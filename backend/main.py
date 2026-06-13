"""
EtsyLens — Backend API

Routes:
  GET  /auth/login          → Redirect to Etsy OAuth
  GET  /auth/callback        → Handle OAuth callback, store tokens
  GET  /api/shop             → Get connected shop info
  GET  /api/receipts         → Get shop receipts (orders)
  GET  /api/listings         → Get shop listings
  POST /api/costs/{listing}  → Set product costs for a listing
  GET  /api/dashboard        → Aggregated profit dashboard data
"""

import secrets
from datetime import datetime, timedelta
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from config import settings
from models import init_db, get_db, Shop, Listing, ProductCost
from etsy_oauth import (
    generate_code_verifier,
    generate_code_challenge,
    build_auth_url,
    exchange_code_for_token,
    refresh_access_token,
)
import etsy_client

app = FastAPI(title="EtsyLens API", version="0.1.0")

# CORS — allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
def on_startup():
    init_db()


# --- In-memory OAuth state (use Redis in production) ---
oauth_sessions: dict[str, dict] = {}


# ===================== AUTH ROUTES =====================

@app.get("/auth/login")
async def auth_login():
    """Start the OAuth flow — redirect user to Etsy."""
    state = secrets.token_urlsafe(16)
    code_verifier = generate_code_verifier()
    code_challenge = generate_code_challenge(code_verifier)

    # Store verifier so we can use it in the callback
    oauth_sessions[state] = {"code_verifier": code_verifier}

    auth_url = build_auth_url(state, code_challenge)
    return RedirectResponse(url=auth_url)


@app.get("/auth/callback")
async def auth_callback(
    code: str = Query(...),
    state: str = Query(...),
    db: Session = Depends(get_db),
):
    """Handle Etsy's OAuth callback — exchange code for tokens."""
    # Validate state
    session = oauth_sessions.pop(state, None)
    if not session:
        raise HTTPException(status_code=400, detail="Invalid or expired OAuth state")

    # Exchange code for tokens
    token_data = await exchange_code_for_token(code, session["code_verifier"])

    access_token = token_data["access_token"]
    refresh_token = token_data["refresh_token"]
    expires_in = token_data.get("expires_in", 3600)

    # Get the user's shop info
    shop_data = await etsy_client.get_shop(access_token)

    # Handle the response — could be a single shop or a list
    if isinstance(shop_data, list):
        shop_info = shop_data[0]
    elif "results" in shop_data:
        shop_info = shop_data["results"][0] if shop_data["results"] else None
    else:
        shop_info = shop_data

    if not shop_info:
        raise HTTPException(status_code=400, detail="No shop found for this account")

    etsy_shop_id = shop_info.get("shop_id")
    shop_name = shop_info.get("shop_name", "Unknown Shop")

    # Upsert shop record
    existing = db.query(Shop).filter(Shop.etsy_shop_id == etsy_shop_id).first()
    if existing:
        existing.access_token = access_token
        existing.refresh_token = refresh_token
        existing.token_expires_at = datetime.utcnow() + timedelta(seconds=expires_in)
        existing.shop_name = shop_name
    else:
        new_shop = Shop(
            etsy_shop_id=etsy_shop_id,
            shop_name=shop_name,
            access_token=access_token,
            refresh_token=refresh_token,
            token_expires_at=datetime.utcnow() + timedelta(seconds=expires_in),
        )
        db.add(new_shop)

    db.commit()

    # Redirect to frontend with success
    return RedirectResponse(url=f"{settings.frontend_url}/dashboard?connected=true")


# ===================== API ROUTES =====================

async def get_active_shop(db: Session = Depends(get_db)) -> Shop:
    """Get the first connected shop (MVP: single-shop support)."""
    shop = db.query(Shop).first()
    if not shop:
        raise HTTPException(status_code=401, detail="No shop connected. Please connect your Etsy shop.")

    # Refresh token if expired
    if shop.token_expires_at and shop.token_expires_at < datetime.utcnow():
        try:
            token_data = await refresh_access_token(shop.refresh_token)
            shop.access_token = token_data["access_token"]
            shop.refresh_token = token_data["refresh_token"]
            shop.token_expires_at = datetime.utcnow() + timedelta(
                seconds=token_data.get("expires_in", 3600)
            )
            db.commit()
        except Exception:
            raise HTTPException(status_code=401, detail="Token expired. Please reconnect your shop.")

    return shop


@app.get("/api/shop")
async def get_shop(shop: Shop = Depends(get_active_shop)):
    """Get connected shop info."""
    return {
        "shop_id": shop.etsy_shop_id,
        "shop_name": shop.shop_name,
        "connected_at": shop.created_at.isoformat(),
    }


@app.get("/api/receipts")
async def get_receipts(
    limit: int = Query(25, ge=1, le=100),
    offset: int = Query(0, ge=0),
    shop: Shop = Depends(get_active_shop),
):
    """Get shop receipts (orders) from Etsy."""
    data = await etsy_client.get_shop_receipts(
        shop.access_token, shop.etsy_shop_id, limit, offset
    )
    return data


@app.get("/api/listings")
async def get_listings(
    limit: int = Query(25, ge=1, le=100),
    offset: int = Query(0, ge=0),
    shop: Shop = Depends(get_active_shop),
):
    """Get shop listings from Etsy."""
    data = await etsy_client.get_shop_listings(
        shop.access_token, shop.etsy_shop_id, limit=limit, offset=offset
    )
    return data


# --- Cost management ---

class CostInput(BaseModel):
    material_cost: float = 0.0  # in dollars
    labor_cost: float = 0.0
    packaging_cost: float = 0.0
    other_cost: float = 0.0
    notes: str = ""


@app.post("/api/costs/{etsy_listing_id}")
async def set_product_cost(
    etsy_listing_id: int,
    cost: CostInput,
    db: Session = Depends(get_db),
    shop: Shop = Depends(get_active_shop),
):
    """Set or update the seller's costs for a listing."""
    # Find or create the listing record
    listing = db.query(Listing).filter(Listing.etsy_listing_id == etsy_listing_id).first()
    if not listing:
        listing = Listing(etsy_listing_id=etsy_listing_id, shop_id=shop.id)
        db.add(listing)
        db.flush()

    # Upsert cost
    existing_cost = db.query(ProductCost).filter(ProductCost.listing_id == listing.id).first()
    if existing_cost:
        existing_cost.material_cost_cents = int(cost.material_cost * 100)
        existing_cost.labor_cost_cents = int(cost.labor_cost * 100)
        existing_cost.packaging_cost_cents = int(cost.packaging_cost * 100)
        existing_cost.other_cost_cents = int(cost.other_cost * 100)
        existing_cost.notes = cost.notes
    else:
        new_cost = ProductCost(
            listing_id=listing.id,
            material_cost_cents=int(cost.material_cost * 100),
            labor_cost_cents=int(cost.labor_cost * 100),
            packaging_cost_cents=int(cost.packaging_cost * 100),
            other_cost_cents=int(cost.other_cost * 100),
            notes=cost.notes,
        )
        db.add(new_cost)

    db.commit()
    return {"status": "ok", "listing_id": etsy_listing_id}


@app.get("/api/dashboard")
async def get_dashboard(
    shop: Shop = Depends(get_active_shop),
):
    """
    Aggregated dashboard data.
    Pulls receipts from Etsy and calculates profit metrics.
    """
    # Fetch recent receipts
    receipts_data = await etsy_client.get_shop_receipts(
        shop.access_token, shop.etsy_shop_id, limit=100, offset=0
    )

    results = receipts_data.get("results", [])

    total_revenue = 0
    total_orders = len(results)
    orders_summary = []

    for receipt in results:
        grandtotal = receipt.get("grandtotal", {})
        amount = grandtotal.get("amount", 0)
        divisor = grandtotal.get("divisor", 100)
        revenue = amount / divisor

        total_revenue += revenue

        orders_summary.append({
            "receipt_id": receipt.get("receipt_id"),
            "created": receipt.get("create_timestamp"),
            "revenue": revenue,
            "currency": grandtotal.get("currency_code", "USD"),
            "status": receipt.get("status"),
            "num_items": len(receipt.get("transactions", [])),
        })

    return {
        "shop_name": shop.shop_name,
        "total_orders": total_orders,
        "total_revenue": round(total_revenue, 2),
        "recent_orders": orders_summary[:10],
    }


# ===================== HEALTH CHECK =====================

@app.get("/health")
async def health():
    return {"status": "ok", "app": "EtsyLens", "version": "0.1.0"}
