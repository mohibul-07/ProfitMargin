"""
Etsy API v3 client.

All financial amounts from Etsy are in the smallest currency unit (cents for USD).
We convert to dollars in the response models, not here.
"""

import httpx
from config import settings

ETSY_BASE = "https://api.etsy.com/v3/application"


def _headers(access_token: str) -> dict:
    return {
        "Authorization": f"Bearer {access_token}",
        "x-api-key": settings.etsy_api_key,
        "Content-Type": "application/x-www-form-urlencoded",
    }


async def get_shop(access_token: str) -> dict:
    """Get the authenticated user's shop info."""
    async with httpx.AsyncClient() as client:
        # First get the user ID
        resp = await client.get(
            f"{ETSY_BASE}/users/me", headers=_headers(access_token)
        )
        resp.raise_for_status()
        user = resp.json()
        user_id = user["user_id"]

        # Then get the shop
        resp = await client.get(
            f"{ETSY_BASE}/users/{user_id}/shops", headers=_headers(access_token)
        )
        resp.raise_for_status()
        return resp.json()


async def get_shop_receipts(
    access_token: str, shop_id: int, limit: int = 25, offset: int = 0
) -> dict:
    """Get shop receipts (orders) with pagination."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{ETSY_BASE}/shops/{shop_id}/receipts",
            params={"limit": limit, "offset": offset},
            headers=_headers(access_token),
        )
        resp.raise_for_status()
        return resp.json()


async def get_receipt_transactions(
    access_token: str, shop_id: int, receipt_id: int
) -> dict:
    """Get transactions (line items) for a specific receipt."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{ETSY_BASE}/shops/{shop_id}/receipts/{receipt_id}/transactions",
            headers=_headers(access_token),
        )
        resp.raise_for_status()
        return resp.json()


async def get_shop_listings(
    access_token: str, shop_id: int, state: str = "active", limit: int = 25, offset: int = 0
) -> dict:
    """Get shop listings with pagination."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{ETSY_BASE}/shops/{shop_id}/listings",
            params={"state": state, "limit": limit, "offset": offset},
            headers=_headers(access_token),
        )
        resp.raise_for_status()
        return resp.json()


async def get_payment_account_ledger(
    access_token: str, shop_id: int, min_created: int, max_created: int,
    limit: int = 25, offset: int = 0
) -> dict:
    """Get shop payment account ledger entries."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{ETSY_BASE}/shops/{shop_id}/payment-account/ledger-entries",
            params={
                "min_created": min_created,
                "max_created": max_created,
                "limit": limit,
                "offset": offset,
            },
            headers=_headers(access_token),
        )
        resp.raise_for_status()
        return resp.json()


async def get_payments(
    access_token: str, shop_id: int, receipt_id: int
) -> dict:
    """Get payment details for a specific receipt."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{ETSY_BASE}/shops/{shop_id}/receipts/{receipt_id}/payments",
            headers=_headers(access_token),
        )
        resp.raise_for_status()
        return resp.json()
