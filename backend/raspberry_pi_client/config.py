import os

# ============================================================
# RASPBERRY PI CLIENT - Configuration
# Change BACKEND_URL to your Windows laptop's IP address!
# ============================================================

# Find your laptop IP: run 'ipconfig' on Windows and look for IPv4 Address
BACKEND_URL = os.environ.get('BACKEND_URL', 'http://192.168.1.100:8000')

TROLLEY_ID = os.environ.get('TROLLEY_ID', 'TROLLEY-001')
PI_ID = os.environ.get('PI_ID', 'PI-001')

HEARTBEAT_INTERVAL = 30    # Seconds between heartbeat requests
WEIGHT_STABLE_SAMPLES = 5  # Number of weight readings to average
WEIGHT_STABLE_THRESHOLD = 0.02  # kg - max variance for stable reading
YOLO_MODEL_PATH = 'best.pt'
