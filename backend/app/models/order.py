import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class OrderStatus(str, enum.Enum):
    CREATED = 'CREATED'
    CONFIRMED = 'CONFIRMED'
    PAID = 'PAID'
    COMPLETED = 'COMPLETED'
    CANCELLED = 'CANCELLED'


class Order(Base):
    __tablename__ = 'orders'

    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String(50), unique=True, nullable=False)
    session_id = Column(Integer, ForeignKey('cart_sessions.id'), nullable=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=True)
    trolley_id = Column(Integer, ForeignKey('trolleys.id'), nullable=True)
    subtotal = Column(Float, nullable=False)
    discount = Column(Float, default=0.0, nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(Enum(OrderStatus), default=OrderStatus.CREATED, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    session = relationship('CartSession', back_populates='order')
    user = relationship('User', back_populates='orders')
    trolley = relationship('Trolley', back_populates='orders')
    items = relationship('OrderItem', back_populates='order', cascade='all, delete-orphan')
    payment = relationship('Payment', back_populates='order', uselist=False)
    exit_verification = relationship('ExitVerification', back_populates='order', uselist=False)
