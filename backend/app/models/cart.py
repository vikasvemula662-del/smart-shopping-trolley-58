import enum, uuid
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class CartStatus(str, enum.Enum):
    ACTIVE = 'ACTIVE'
    CHECKOUT = 'CHECKOUT'
    PAYMENT_PENDING = 'PAYMENT_PENDING'
    PAID = 'PAID'
    COMPLETED = 'COMPLETED'
    CANCELLED = 'CANCELLED'


class CartSession(Base):
    __tablename__ = 'cart_sessions'

    id = Column(Integer, primary_key=True, index=True)
    session_code = Column(String(50), unique=True, nullable=False, default=lambda: str(uuid.uuid4())[:8].upper())
    user_id = Column(Integer, ForeignKey('users.id'), nullable=True)
    trolley_id = Column(Integer, ForeignKey('trolleys.id'), nullable=True)
    status = Column(Enum(CartStatus), default=CartStatus.ACTIVE, nullable=False)
    total_amount = Column(Float, default=0.0, nullable=False)
    started_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    ended_at = Column(DateTime, nullable=True)

    user = relationship('User', back_populates='cart_sessions')
    trolley = relationship('Trolley', back_populates='cart_sessions')
    items = relationship('CartItem', back_populates='session', cascade='all, delete-orphan')
    order = relationship('Order', back_populates='session', uselist=False)
