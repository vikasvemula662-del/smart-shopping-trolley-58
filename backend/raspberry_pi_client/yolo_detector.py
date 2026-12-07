"""
yolo_detector.py - Product detection using YOLO on Raspberry Pi 4.
Uses Ultralytics YOLOv8 / YOLOv5 (NCNN/ONNX/PyTorch).
Includes simulation mode for local testing without model files.
"""
import os
import logging
from config import YOLO_MODEL_PATH

logger = logging.getLogger(__name__)

class YOLODetector:
    def __init__(self, model_path=None, confidence_threshold=0.55, mock=False):
        self.model_path = model_path or YOLO_MODEL_PATH
        self.conf_threshold = confidence_threshold
        self.mock = mock
        self.model = None
        self._init_model()

    def _init_model(self):
        if self.mock:
            logger.info("YOLO Detector initialized in MOCK mode.")
            return

        if not os.path.exists(self.model_path):
            logger.warning(f"YOLO model file not found at '{self.model_path}'. Running in MOCK detector mode.")
            self.mock = True
            return

        try:
            from ultralytics import YOLO
            self.model = YOLO(self.model_path)
            logger.info(f"Loaded YOLO model from {self.model_path}")
        except ImportError:
            logger.warning("ultralytics library not installed. Falling back to MOCK mode.")
            self.mock = True
        except Exception as e:
            logger.error(f"Error loading YOLO model: {e}. Falling back to MOCK mode.")
            self.mock = True

    def detect(self, frame):
        """
        Runs object detection on a frame (np.ndarray).
        Returns a list of dicts:
        [
            {"class_name": str, "confidence": float, "box": [x1, y1, x2, y2]}
        ]
        """
        if self.mock or self.model is None or frame is None:
            return []

        try:
            results = self.model.predict(source=frame, conf=self.conf_threshold, verbose=False)
            detections = []
            for result in results:
                boxes = result.boxes
                for box in boxes:
                    cls_id = int(box.cls[0].item())
                    conf = float(box.conf[0].item())
                    cls_name = self.model.names.get(cls_id, f"class_{cls_id}")
                    xyxy = box.xyxy[0].tolist()
                    detections.append({
                        "class_name": cls_name,
                        "confidence": round(conf, 4),
                        "box": [round(coord, 1) for coord in xyxy]
                    })
            return detections
        except Exception as e:
            logger.error(f"Inference error: {e}")
            return []

    def mock_detect(self, class_name, confidence=0.92):
        """Helper to simulate product detection for end-to-end testing."""
        return [{
            "class_name": class_name,
            "confidence": confidence,
            "box": [100.0, 100.0, 300.0, 300.0]
        }]
