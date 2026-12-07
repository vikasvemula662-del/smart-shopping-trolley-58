import uuid
import logging
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.payment import Payment, PaymentStatus, PaymentMethod
from app.models.order import Order, OrderStatus
from app.models.cart import CartSession, CartStatus
from app.schemas.payment import PaymentCreate

logger = logging.getLogger(__name__)


def create_payment(db: Session, data: PaymentCreate):
    order = db.query(Order).filter(Order.id == data.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail='Order not found')

    # Don't create a second payment if one already exists
    existing = db.query(Payment).filter(Payment.order_id == data.order_id).first()
    if existing:
        return existing

    qr_reference = f'QR-{uuid.uuid4().hex[:12].upper()}'

    payment = Payment(
        order_id=data.order_id,
        amount=order.total_amount,
        payment_method=data.payment_method,
        qr_reference=qr_reference,
        status=PaymentStatus.PENDING
    )
    db.add(payment)
    order.status = OrderStatus.CONFIRMED

    # Update cart session
    if order.session_id:
        session = db.query(CartSession).filter(CartSession.id == order.session_id).first()
        if session:
            session.status = CartStatus.PAYMENT_PENDING

    db.commit()
    db.refresh(payment)
    logger.info(f'Payment created for order {order.order_number}. QR: {qr_reference}')
    return payment


def simulate_payment_success(db: Session, payment_id: int):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail='Payment not found')
    if payment.status == PaymentStatus.SUCCESS:
        return payment

    payment.status = PaymentStatus.SUCCESS
    payment.transaction_id = f'TXN-{uuid.uuid4().hex[:10].upper()}'
    payment.payment_time = datetime.utcnow()

    # Update order and session
    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if order:
        order.status = OrderStatus.PAID
        if order.session_id:
            session = db.query(CartSession).filter(CartSession.id == order.session_id).first()
            if session:
                session.status = CartStatus.PAID

    db.commit()
    db.refresh(payment)
    logger.info(f'Payment {payment.id} marked as SUCCESS (simulation)')
    return payment


def get_payment(db: Session, payment_id: int):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail='Payment not found')
    return payment
