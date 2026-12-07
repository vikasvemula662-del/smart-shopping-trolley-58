# api_client.py - Sends HTTP requests to the FastAPI backend.
#
# The Raspberry Pi should NEVER connect to MySQL directly.
# ALL communication goes through these API functions.
#

import requests
import logging
from datetime import datetime
from config import BACKEND_URL, TROLLEY_ID, PI_ID

logger = logging.getLogger(__name__)

TIMEOUT = 10  # seconds


def _post(endpoint, data):
    url = f'{BACKEND_URL}{endpoint}'
    try:
        resp = requests.post(url, json=data, timeout=TIMEOUT)
        resp.raise_for_status()
        return resp.json()
    except requests.exceptions.ConnectionError:
        logger.error(f'Cannot connect to backend at {BACKEND_URL}. Is it running?')
        return None
    except requests.exceptions.Timeout:
        logger.error(f'Request to {url} timed out after {TIMEOUT}s')
        return None
    except Exception as e:
        logger.error(f'API error: {e}')
        return None


def _get(endpoint):
    url = f'{BACKEND_URL}{endpoint}'
    try:
        resp = requests.get(url, timeout=TIMEOUT)
        resp.raise_for_status()
        return resp.json()
    except Exception as e:
        logger.error(f'GET {url} failed: {e}')
        return None


def health_check():
    return _get('/health')


def send_heartbeat(battery_level=None, camera_ok=True, load_cell_ok=True, lcd_ok=True):
    return _post('/api/iot/heartbeat', {
        'raspberry_pi_id': PI_ID,
        'trolley_id': TROLLEY_ID,
        'battery_level': battery_level,
        'camera_status': 'OK' if camera_ok else 'ERROR',
        'load_cell_status': 'OK' if load_cell_ok else 'ERROR',
        'lcd_status': 'OK' if lcd_ok else 'ERROR',
        'timestamp': datetime.utcnow().isoformat()
    })


def send_yolo_detection(yolo_class_name, confidence):
    return _post('/api/iot/product-detection', {
        'trolley_id': TROLLEY_ID,
        'yolo_class_name': yolo_class_name,
        'confidence': confidence,
        'timestamp': datetime.utcnow().isoformat()
    })


def send_weight_reading(weight_kg, session_id=None, product_id=None):
    return _post('/api/iot/weight', {
        'trolley_id': TROLLEY_ID,
        'session_id': session_id,
        'product_id': product_id,
        'weight': weight_kg,
        'unit': 'kg',
        'timestamp': datetime.utcnow().isoformat()
    })


def update_location(node_id):
    return _post('/api/iot/location', {
        'trolley_id': TROLLEY_ID,
        'node_id': node_id
    })


def start_cart(user_id=None):
    return _post('/api/cart/start', {
        'trolley_number': TROLLEY_ID,
        'user_id': user_id
    })


def get_cart(session_id):
    return _get(f'/api/cart/{session_id}')


def add_product_to_cart(session_id, product_id, quantity=1, measured_weight=None):
    return _post(f'/api/cart/{session_id}/items', {
        'product_id': product_id,
        'quantity': quantity,
        'measured_weight': measured_weight,
        'camera_verified': True,
        'weight_verified': measured_weight is not None
    })


def checkout_cart(session_id):
    return _post(f'/api/cart/{session_id}/checkout', {})


def create_payment(order_id):
    return _post('/api/payments/create', {'order_id': order_id, 'payment_method': 'MOCK'})


def get_payment_status(payment_id):
    return _get(f'/api/payments/{payment_id}')


def get_navigation_route(start_node, dest_node):
    return _post('/api/navigation/route', {
        'start_node_id': start_node,
        'destination_node_id': dest_node
    })


def verify_exit(order_id):
    return _post('/api/exit/verify', {
        'trolley_id': TROLLEY_ID,
        'order_id': order_id
    })
