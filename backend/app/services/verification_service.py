import logging
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.product import Product
from app.models.cart_item import CartItem, VerificationStatus
from app.models.product_detection import ProductDetectionLog, DetectionMethod
from app.models.order import Order, OrderStatus
from app.models.payment import Payment, PaymentStatus
from app.models.trolley import Trolley
from app.models.exit_verification import ExitVerification, ExitVerificationStatus
from app.core.config import settings

logger = logging.getLogger(__name__)


def verify_product_detection(
    db: Session,
    trolley_db_id: int,
    product: Product,
    yolo_class_name: str,
    confidence: float,
    measured_weight: float = None
) -> dict:
    # Step 1: Check YOLO confidence threshold
    threshold = settings.YOLO_CONFIDENCE_THRESHOLD
    if confidence < threshold:
        _log_detection(db, trolley_db_id, None, yolo_class_name, confidence, measured_weight, 'FAILED')
        return {
            'verified': False,
            'message': f'YOLO confidence {confidence:.0%} is below threshold {threshold:.0%}. Please scan again.'
        }

    # Step 2: Check weight if provided
    weight_ok = True
    weight_message = ''
    if measured_weight and product.expected_weight:
        tolerance = settings.WEIGHT_TOLERANCE_PERCENT / 100.0
        lower = product.expected_weight * (1 - tolerance)
        upper = product.expected_weight * (1 + tolerance)
        if not (lower <= measured_weight <= upper):
            weight_ok = False
            weight_message = (f'Weight mismatch: measured {measured_weight:.3f}kg, '
                              f'expected {product.expected_weight:.3f}kg '
                              f'(tolerance {settings.WEIGHT_TOLERANCE_PERCENT}%)')

    # Step 3: Check stock
    if product.stock_quantity <= 0:
        _log_detection(db, trolley_db_id, product.id, yolo_class_name, confidence, measured_weight, 'FAILED')
        return {'verified': False, 'message': f'{product.name} is out of stock'}

    if not weight_ok:
        _log_detection(db, trolley_db_id, product.id, yolo_class_name, confidence, measured_weight, 'FAILED')
        return {'verified': False, 'message': weight_message}

    _log_detection(db, trolley_db_id, product.id, yolo_class_name, confidence, measured_weight, 'VERIFIED')
    return {
        'verified': True,
        'message': 'Product verified successfully',
        'product': product,
        'weight_ok': weight_ok
    }


def _log_detection(db, trolley_id, product_id, yolo_class, confidence, weight, status):
    log = ProductDetectionLog(
        trolley_id=trolley_id,
        product_id=product_id,
        detection_method=DetectionMethod.YOLO if confidence else DetectionMethod.WEIGHT,
        confidence=confidence,
        measured_weight=weight,
        yolo_class_name=yolo_class,
        verification_status=status,
        timestamp=datetime.utcnow()
    )
    db.add(log)
    db.commit()


def verify_exit(db: Session, trolley_number: str, order_id: int):
    trolley = db.query(Trolley).filter(Trolley.trolley_number == trolley_number).first()
    if not trolley:
        raise HTTPException(status_code=404, detail=f'Trolley {trolley_number} not found')

    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail=f'Order {order_id} not found')

    payment = db.query(Payment).filter(Payment.order_id == order_id).first()

    payment_ok = payment and payment.status == PaymentStatus.SUCCESS
    product_ok = order.status in [OrderStatus.PAID, OrderStatus.COMPLETED]
    amount_ok = payment and round(payment.amount, 2) == round(order.total_amount, 2)

    messages = []
    if not payment_ok:
        messages.append('Payment not completed')
    if not product_ok:
        messages.append('Order not confirmed')
    if not amount_ok:
        messages.append('Payment amount does not match order total')

    exit_allowed = payment_ok and product_ok and amount_ok
    status = ExitVerificationStatus.APPROVED if exit_allowed else ExitVerificationStatus.REJECTED
    message = 'Payment and products verified. Exit allowed.' if exit_allowed else '; '.join(messages)

    ev = ExitVerification(
        order_id=order_id,
        trolley_id=trolley.id,
        payment_verified=payment_ok,
        product_verified=product_ok,
        amount_verified=amount_ok,
        verification_status=status,
        message=message,
        verified_at=datetime.utcnow()
    )
    db.add(ev)
    if exit_allowed:
        order.status = OrderStatus.COMPLETED
    db.commit()
    logger.info(f'Exit verification for order {order_id}: {status}')
    return {'exit_allowed': exit_allowed, 'message': message, 'verification_status': status}
