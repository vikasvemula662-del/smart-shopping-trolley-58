from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.payment import PaymentMethod, PaymentStatus


class PaymentCreate(BaseModel):
    order_id: int
    payment_method: PaymentMethod = PaymentMethod.MOCK


class PaymentOut(BaseModel):
    id: int
    order_id: int
    amount: float
    payment_method: PaymentMethod
    transaction_id: Optional[str]
    qr_reference: Optional[str]
    status: PaymentStatus
    payment_time: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True
