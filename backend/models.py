"""
Database models for EtsyLens.

Core tables:
- Shop: connected Etsy shop info + OAuth tokens
- Listing: product listings synced from Etsy
- Order: receipts/orders synced from Etsy
- OrderItem: individual line items within an order
- ProductCost: seller-entered costs per listing (the key value-add)
"""

from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, create_engine
)
from sqlalchemy.orm import declarative_base, relationship, sessionmaker
from config import settings

Base = declarative_base()


class Shop(Base):
    __tablename__ = "shops"

    id = Column(Integer, primary_key=True)
    etsy_shop_id = Column(Integer, unique=True, nullable=False)
    shop_name = Column(String(255))
    access_token = Column(Text, nullable=False)
    refresh_token = Column(Text, nullable=False)
    token_expires_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    listings = relationship("Listing", back_populates="shop")
    orders = relationship("Order", back_populates="shop")


class Listing(Base):
    __tablename__ = "listings"

    id = Column(Integer, primary_key=True)
    etsy_listing_id = Column(Integer, unique=True, nullable=False)
    shop_id = Column(Integer, ForeignKey("shops.id"), nullable=False)
    title = Column(String(500))
    price_cents = Column(Integer)  # price in cents
    currency = Column(String(3), default="USD")
    quantity = Column(Integer)
    state = Column(String(50))
    url = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    synced_at = Column(DateTime, default=datetime.utcnow)

    shop = relationship("Shop", back_populates="listings")
    costs = relationship("ProductCost", back_populates="listing")
    order_items = relationship("OrderItem", back_populates="listing")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True)
    etsy_receipt_id = Column(Integer, unique=True, nullable=False)
    shop_id = Column(Integer, ForeignKey("shops.id"), nullable=False)
    buyer_email = Column(String(255))
    subtotal_cents = Column(Integer)
    shipping_cost_cents = Column(Integer)
    total_price_cents = Column(Integer)
    etsy_fee_cents = Column(Integer)  # total Etsy fees (listing + transaction + processing)
    net_revenue_cents = Column(Integer)  # what the seller actually receives
    discount_cents = Column(Integer, default=0)
    tax_cents = Column(Integer, default=0)
    status = Column(String(50))
    created_at = Column(DateTime)
    synced_at = Column(DateTime, default=datetime.utcnow)

    shop = relationship("Shop", back_populates="orders")
    items = relationship("OrderItem", back_populates="order")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True)
    etsy_transaction_id = Column(Integer, unique=True, nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    listing_id = Column(Integer, ForeignKey("listings.id"), nullable=True)
    title = Column(String(500))
    quantity = Column(Integer)
    price_cents = Column(Integer)
    shipping_cost_cents = Column(Integer, default=0)

    order = relationship("Order", back_populates="items")
    listing = relationship("Listing", back_populates="order_items")


class ProductCost(Base):
    """
    Seller-entered costs per listing.
    This is the core value-add — Etsy doesn't track these.
    """
    __tablename__ = "product_costs"

    id = Column(Integer, primary_key=True)
    listing_id = Column(Integer, ForeignKey("listings.id"), nullable=False)
    material_cost_cents = Column(Integer, default=0)
    labor_cost_cents = Column(Integer, default=0)
    packaging_cost_cents = Column(Integer, default=0)
    other_cost_cents = Column(Integer, default=0)
    notes = Column(Text)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    listing = relationship("Listing", back_populates="costs")

    @property
    def total_cost_cents(self) -> int:
        return (
            self.material_cost_cents
            + self.labor_cost_cents
            + self.packaging_cost_cents
            + self.other_cost_cents
        )


# --- Database setup ---

engine = create_engine(settings.database_url, echo=False)
SessionLocal = sessionmaker(bind=engine)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
