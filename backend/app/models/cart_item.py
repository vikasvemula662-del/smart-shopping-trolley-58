import enum
from datetime import datetime
from sqlalchemy import Column, Integer, Float, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class VerificationStatus(str, enum.Enum):
    PENDING = 'PENDING'
    VERIFIED = 'VERIFIED'
    FAILED = 'FAILED'


class CartItem(Base):
    __tablename__ = 'cart_items'

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey('cart_sessions.id'), nullable=False)
    product_id = Column(Integer, ForeignKey('products.id'), nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    unit_price = Column(Float, nullable=False)            # Price locked at add time
    subtotal = Column(Float, nullable=False)              # quantity * unit_price
    measured_weight = Column(Float, nullable=True)        # Actual weight from load cell
    camera_verified = Column(Boolean, default=False)      # YOLO detected it
    weight_verified = Column(Boolean, default=False)      # Weight matched
    verification_status = Column(Enum(VerificationStatus), default=VerificationStatus.PENDING)
    added_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    session = relationship('CartSession', back_populates='items')
    product = relationship('Product', back_populates='cart_items')
