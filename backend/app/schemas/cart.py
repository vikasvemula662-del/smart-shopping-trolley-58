from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.cart import CartStatus
from app.models.cart_item import VerificationStatus


class CartStart(BaseModel):
    trolley_number: str
    user_id: Optional[int] = None


class CartItemAdd(BaseModel):
    product_id: int
    quantity: int = 1
    measured_weight: Optional[float] = None
    camera_verified: bool = False
    weight_verified: bool = False


class CartItemUpdate(BaseModel):
    quantity: Optional[int] = None
    measured_weight: Optional[float] = None


class CartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    subtotal: float
    measured_weight: Optional[float]
    camera_verified: bool
    weight_verified: bool
    verification_status: VerificationStatus
    added_at: datetime

    class Config:
        from_attributes = True


class CartSessionOut(BaseModel):
    id: int
    session_code: str
    user_id: Optional[int]
    trolley_id: Optional[int]
    status: CartStatus
    total_amount: float
    started_at: datetime
    ended_at: Optional[datetime]
    items: List[CartItemOut] = []

    class Config:
        from_attributes = True
