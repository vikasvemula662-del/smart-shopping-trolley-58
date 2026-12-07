from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.exit_verification import ExitVerificationStatus


class ExitVerifyRequest(BaseModel):
    trolley_id: str
    order_id: int


class ExitVerifyResponse(BaseModel):
    exit_allowed: bool
    message: str
    verification_status: ExitVerificationStatus


class ExitVerificationOut(BaseModel):
    id: int
    order_id: int
    payment_verified: bool
    product_verified: bool
    amount_verified: bool
    verification_status: ExitVerificationStatus
    message: Optional[str]
    verified_at: datetime

    class Config:
        from_attributes = True
