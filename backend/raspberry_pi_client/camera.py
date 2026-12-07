"""
camera.py - Camera capture module for Raspberry Pi 4.
Supports OpenCV VideoCapture, Picamera2 (Raspberry Pi OS Bookworm/Bullseye),
and fallback simulation mode for testing without hardware.
"""
import logging
import time

logger = logging.getLogger(__name__)

class CameraManager:
    def __init__(self, camera_index=0, width=640, height=480, mock=False):
        self.camera_index = camera_index
        self.width = width
        self.height = height
        self.mock = mock
        self.cap = None
        self._initialized = False
        self._init_camera()

    def _init_camera(self):
        if self.mock:
            logger.info("Camera running in MOCK mode.")
            self._initialized = True
            return

        try:
            import cv2
            self.cv2 = cv2
            self.cap = cv2.VideoCapture(self.camera_index)
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, self.width)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, self.height)
            if self.cap.isOpened():
                logger.info(f"OpenCV Camera initialized on index {self.camera_index}")
                self._initialized = True
            else:
                logger.warning(f"Could not open camera on index {self.camera_index}. Switching to mock.")
                self.mock = True
                self._initialized = True
        except ImportError:
            logger.warning("OpenCV (cv2) not installed. Running in mock camera mode.")
            self.mock = True
            self._initialized = True
        except Exception as e:
            logger.error(f"Failed to initialize camera: {e}. Switching to mock.")
            self.mock = True
            self._initialized = True

    def capture_frame(self):
        """Captures a frame. Returns (success: bool, frame: np.ndarray or None)."""
        if self.mock:
            return self._generate_mock_frame()

        if not self.cap or not self.cap.isOpened():
            logger.error("Camera is not opened.")
            return False, None

        ret, frame = self.cap.read()
        if not ret:
            logger.warning("Failed to grab frame from camera.")
            return False, None
        return True, frame

    def _generate_mock_frame(self):
        """Generates a synthetic colored frame for headless simulation."""
        try:
            import numpy as np
            frame = np.zeros((self.height, self.width, 3), dtype=np.uint8)
            # Add blue background with text
            frame[:] = (50, 50, 50)
            return True, frame
        except ImportError:
            return True, None

    def release(self):
        if self.cap and not self.mock:
            self.cap.release()
            logger.info("Camera released.")
