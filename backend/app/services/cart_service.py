import uuid
import logging
from sqlalchemy.orm import Session
from fastapi import HTTPException
from datetime import datetime
from app.models.cart import CartSession, CartStatus
from app.models.cart_item import CartItem, VerificationStatus
from app.models.product import Product
from app.models.trolley import Trolley, TrolleyStatus
from app.schemas.cart import CartStart, CartItemAdd, CartItemUpdate

logger = logging.getLogger(__name__)


def start_cart_session(db: Session, data: CartStart):
    # Find the trolley
    trolley = db.query(Trolley).filter(Trolley.trolley_number == data.trolley_number).first()
    if not trolley:
        raise HTTPException(status_code=404, detail=f'Trolley {data.trolley_number} not found')
    if trolley.status not in [TrolleyStatus.AVAILABLE, TrolleyStatus.ACTIVE]:
        raise HTTPException(status_code=400, detail=f'Trolley is not available (status: {trolley.status})')

    # Cancel any existing active session for this trolley
    existing = db.query(CartSession).filter(
        CartSession.trolley_id == trolley.id,
        CartSession.status == CartStatus.ACTIVE
    ).first()
    if existing:
        existing.status = CartStatus.CANCELLED
        existing.ended_at = datetime.utcnow()

    # Create new session
    session = CartSession(
        session_code=str(uuid.uuid4())[:8].upper(),
        user_id=data.user_id,
        trolley_id=trolley.id,
        status=CartStatus.ACTIVE,
        total_amount=0.0
    )
    trolley.status = TrolleyStatus.ACTIVE
    db.add(session)
    db.commit()
    db.refresh(session)
    logger.info(f'Cart session {session.session_code} started for trolley {trolley.trolley_number}')
    return session


def get_cart_session(db: Session, session_id: int):
    session = db.query(CartSession).filter(CartSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail='Cart session not found')
    return session


def add_item_to_cart(db: Session, session_id: int, data: CartItemAdd):
    session = get_cart_session(db, session_id)
    if session.status != CartStatus.ACTIVE:
        raise HTTPException(status_code=400, detail='Session is not active')
    if data.quantity <= 0:
        raise HTTPException(status_code=400, detail='Quantity must be positive')

    product = db.query(Product).filter(Product.id == data.product_id, Product.is_active == True).first()
    if not product:
        raise HTTPException(status_code=404, detail='Product not found')
    if product.stock_quantity < data.quantity:
        raise HTTPException(status_code=400, detail=f'Only {product.stock_quantity} units in stock')

    # Check if product already in cart
    existing_item = db.query(CartItem).filter(
        CartItem.session_id == session_id,
        CartItem.product_id == data.product_id
    ).first()

    if existing_item:
        existing_item.quantity += data.quantity
        existing_item.subtotal = existing_item.quantity * existing_item.unit_price
        if data.measured_weight:
            existing_item.measured_weight = data.measured_weight
        db.commit()
        db.refresh(existing_item)
        _recalculate_total(db, session)
        return existing_item

    item = CartItem(
        session_id=session_id,
        product_id=data.product_id,
        quantity=data.quantity,
        unit_price=product.price,  # Always use DB price - never trust frontend!
        subtotal=data.quantity * product.price,
        measured_weight=data.measured_weight,
        camera_verified=data.camera_verified,
        weight_verified=data.weight_verified,
        verification_status=VerificationStatus.PENDING
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    _recalculate_total(db, session)
    logger.info(f'Added product {product.name} to cart session {session_id}')
    return item


def remove_item_from_cart(db: Session, session_id: int, item_id: int):
    session = get_cart_session(db, session_id)
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.session_id == session_id).first()
    if not item:
        raise HTTPException(status_code=404, detail='Cart item not found')
    db.delete(item)
    db.commit()
    _recalculate_total(db, session)
    return {'message': 'Item removed from cart'}


def _recalculate_total(db: Session, session: CartSession):
    # Always calculate total on server - never trust client!
    items = db.query(CartItem).filter(CartItem.session_id == session.id).all()
    session.total_amount = sum(item.subtotal for item in items)
    db.commit()
