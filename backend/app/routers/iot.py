import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.database.database import get_db
from app.models.trolley import Trolley, TrolleyStatus
from app.models.sensor_log import SensorLog, SensorType
from app.schemas.sensor import YoloDetectionRequest, WeightRequest, LocationUpdateRequest
from app.schemas.trolley import HeartbeatRequest
from app.services import verification_service, product_service
from app.services.cart_service import get_cart_session, add_item_to_cart
from app.schemas.cart import CartItemAdd
from app.core.config import settings

router = APIRouter(prefix='/api/iot', tags=['IoT'])
logger = logging.getLogger(__name__)


def _get_trolley_by_number(db: Session, trolley_number: str) -> Trolley:
    t = db.query(Trolley).filter(Trolley.trolley_number == trolley_number).first()
    if not t:
        raise HTTPException(status_code=404, detail=f'Trolley {trolley_number} not found')
    return t


@router.post('/heartbeat')
def heartbeat(data: HeartbeatRequest, db: Session = Depends(get_db)):
    trolley = _get_trolley_by_number(db, data.trolley_id)
    trolley.last_seen = datetime.utcnow()
    if data.battery_level is not None:
        trolley.battery_level = data.battery_level
    if trolley.status == TrolleyStatus.OFFLINE:
        trolley.status = TrolleyStatus.AVAILABLE
    db.commit()
    logger.info(f'Heartbeat from {data.trolley_id} | Battery: {data.battery_level}%')
    return {'success': True, 'message': f'Heartbeat received from {data.trolley_id}',
            'server_time': datetime.utcnow().isoformat()}


@router.post('/product-detection')
def yolo_product_detection(data: YoloDetectionRequest, db: Session = Depends(get_db)):
    trolley = _get_trolley_by_number(db, data.trolley_id)
    logger.info(f'YOLO detection from {data.trolley_id}: class={data.yolo_class_name} conf={data.confidence:.2%}')

    # Find product by YOLO class name
    product = product_service.get_product_by_yolo_class(db, data.yolo_class_name)
    if not product:
        logger.warning(f'Unknown YOLO class: {data.yolo_class_name}')
        return {
            'success': False,
            'message': f'Unknown product class: {data.yolo_class_name}. Please register this product.',
            'data': None
        }

    # Check confidence
    if data.confidence < settings.YOLO_CONFIDENCE_THRESHOLD:
        return {
            'success': False,
            'message': f'Confidence {data.confidence:.0%} below threshold {settings.YOLO_CONFIDENCE_THRESHOLD:.0%}. Please re-scan.',
            'data': None
        }

    return {
        'success': True,
        'message': f'Product identified: {product.name}',
        'data': {
            'product_id': product.id,
            'name': product.name,
            'price': product.price,
            'expected_weight': product.expected_weight,
            'location_id': product.location_id,
            'stock_quantity': product.stock_quantity
        }
    }


@router.post('/weight')
def weight_reading(data: WeightRequest, db: Session = Depends(get_db)):
    trolley = _get_trolley_by_number(db, data.trolley_id)
    logger.info(f'Weight reading from {data.trolley_id}: {data.weight}{data.unit}')

    # Save sensor log
    log = SensorLog(
        trolley_id=trolley.id,
        sensor_type=SensorType.LOAD_CELL,
        value=data.weight,
        unit=data.unit,
        timestamp=data.timestamp or datetime.utcnow()
    )
    db.add(log)
    db.commit()

    # If product_id given, verify weight
    if data.product_id:
        product = db.query(__import__('app.models.product', fromlist=['Product']).Product).filter_by(id=data.product_id).first()
        if product and product.expected_weight:
            tolerance = settings.WEIGHT_TOLERANCE_PERCENT / 100.0
            lower = product.expected_weight * (1 - tolerance)
            upper = product.expected_weight * (1 + tolerance)
            weight_ok = lower <= data.weight <= upper
            return {
                'success': True,
                'message': 'Weight OK' if weight_ok else 'Weight mismatch',
                'data': {
                    'measured': data.weight,
                    'expected': product.expected_weight,
                    'tolerance_percent': settings.WEIGHT_TOLERANCE_PERCENT,
                    'weight_ok': weight_ok
                }
            }

    return {'success': True, 'message': 'Weight logged', 'data': {'weight': data.weight, 'unit': data.unit}}


@router.post('/location')
def update_location(data: LocationUpdateRequest, db: Session = Depends(get_db)):
    trolley = _get_trolley_by_number(db, data.trolley_id)
    trolley.current_node_id = data.node_id
    db.commit()
    return {'success': True, 'message': f'Trolley location updated to node {data.node_id}'}
