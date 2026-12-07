import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class ExitVerificationStatus(str, enum.Enum):
    PENDING = 'PENDING'
    APPROVED = 'APPROVED'
    REJECTED = 'REJECTED'


class ExitVerification(Base):
    __tablename__ = 'exit_verifications'

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey('orders.id'), nullable=False)
    trolley_id = Column(Integer, ForeignKey('trolleys.id'), nullable=False)
    payment_verified = Column(Boolean, default=False)
    product_verified = Column(Boolean, default=False)
    amount_verified = Column(Boolean, default=False)
    verification_status = Column(Enum(ExitVerificationStatus), default=ExitVerificationStatus.PENDING)
    message = Column(String(500), nullable=True)
    verified_at = Column(DateTime, default=datetime.utcnow)

    order = relationship('Order', back_populates='exit_verification')
    trolley = relationship('Trolley', back_populates='exit_verifications')
