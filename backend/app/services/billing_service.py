import uuid
import logging
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.cart import CartSession, CartStatus
from app.models.cart_item import CartItem, VerificationStatus
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.product import Product

logger = logging.getLogger(__name__)


def checkout_session(db: Session, session_id: int):
    session = db.query(CartSession).filter(CartSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail='Cart session not found')
    if session.status != CartStatus.ACTIVE:
        raise HTTPException(status_code=400, detail=f'Session is not active (status: {session.status})')

    items = db.query(CartItem).filter(CartItem.session_id == session_id).all()
    if not items:
        raise HTTPException(status_code=400, detail='Cart is empty')

    # Recalculate subtotal from DB prices - never trust frontend totals
    subtotal = sum(item.subtotal for item in items)
    discount = 0.0
    total_amount = subtotal - discount

    # Generate unique order number
    order_number = f'ORD-{uuid.uuid4().hex[:8].upper()}'

    order = Order(
        order_number=order_number,
        session_id=session_id,
        user_id=session.user_id,
        trolley_id=session.trolley_id,
        subtotal=subtotal,
        discount=discount,
        total_amount=total_amount,
        status=OrderStatus.CREATED
    )
    db.add(order)
    db.flush()  # Get the order ID without committing

    # Copy cart items to order items
    for item in items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
            subtotal=item.subtotal
        )
        db.add(order_item)

        # Reduce stock
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            product.stock_quantity = max(0, product.stock_quantity - item.quantity)

    # Update session status
    session.status = CartStatus.CHECKOUT
    session.ended_at = datetime.utcnow()
    db.commit()
    db.refresh(order)
    logger.info(f'Order {order.order_number} created. Total: {total_amount}')
    return order
