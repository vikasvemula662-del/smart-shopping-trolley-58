"""
load_cell.py - HX711 Load Cell Interface for Raspberry Pi 4.
Measures weight in trolley basket to verify against product catalog weight.
Includes simulation mode when testing without physical HX711 hardware.
"""
import time
import logging
from config import WEIGHT_STABLE_SAMPLES, WEIGHT_STABLE_THRESHOLD

logger = logging.getLogger(__name__)

class LoadCellManager:
    def __init__(self, dout_pin=5, pd_sck_pin=6, reference_unit=1.0, mock=False):
        self.dout_pin = dout_pin
        self.pd_sck_pin = pd_sck_pin
        self.reference_unit = reference_unit
        self.mock = mock
        self.hx = None
        self._current_mock_weight = 0.0
        self._init_hardware()

    def _init_hardware(self):
        if self.mock:
            logger.info("LoadCell initialized in MOCK mode.")
            return

        try:
            # Attempt to import HX711 library (e.g. hx711-multi or hx711py)
            from hx711 import HX711
            self.hx = HX711(dout_pin=self.dout_pin, pd_sck_pin=self.pd_sck_pin)
            self.hx.set_reading_format("MSB", "MSB")
            self.hx.set_reference_unit(self.reference_unit)
            self.hx.reset()
            self.hx.tare()
            logger.info(f"HX711 initialized on DT={self.dout_pin}, SCK={self.pd_sck_pin}")
        except (ImportError, RuntimeError) as e:
            logger.warning(f"HX711 / RPi.GPIO not available ({e}). Using MOCK LoadCell.")
            self.mock = True

    def tare(self):
        """Zeroes the load cell."""
        if self.mock:
            self._current_mock_weight = 0.0
            logger.info("Mock LoadCell tared to 0.0 kg")
            return
        if self.hx:
            self.hx.tare()
            logger.info("HX711 LoadCell tared.")

    def get_weight(self, samples=None):
        """
        Reads average weight in kg.
        """
        samples = samples or WEIGHT_STABLE_SAMPLES
        if self.mock:
            return round(self._current_mock_weight, 3)

        if not self.hx:
            return 0.0

        try:
            val = self.hx.get_weight(samples)
            # Ensure weight is non-negative (ignore minor noise below zero)
            weight = max(0.0, float(val))
            return round(weight, 3)
        except Exception as e:
            logger.error(f"Error reading load cell: {e}")
            return 0.0

    def wait_for_stable_weight(self, timeout=5.0, tolerance=None):
        """
        Polls until the weight reading stabilizes within `tolerance` kg.
        Returns the stable weight (float).
        """
        tolerance = tolerance or WEIGHT_STABLE_THRESHOLD
        if self.mock:
            return round(self._current_mock_weight, 3)

        start_time = time.time()
        readings = []
        while time.time() - start_time < timeout:
            w = self.get_weight(samples=1)
            readings.append(w)
            if len(readings) >= WEIGHT_STABLE_SAMPLES:
                window = readings[-WEIGHT_STABLE_SAMPLES:]
                variance = max(window) - min(window)
                if variance <= tolerance:
                    return round(sum(window) / len(window), 3)
            time.sleep(0.1)

        # Return latest reading if timeout reached
        return self.get_weight()

    def simulate_add_weight(self, added_kg):
        """Helper for simulation/testing: adds weight to the mock cart."""
        self._current_mock_weight = max(0.0, self._current_mock_weight + added_kg)
        logger.info(f"[SIMULATION] Basket weight is now {self._current_mock_weight:.3f} kg (+{added_kg} kg)")

    def simulate_remove_weight(self, removed_kg):
        """Helper for simulation/testing: removes weight from mock cart."""
        self._current_mock_weight = max(0.0, self._current_mock_weight - removed_kg)
        logger.info(f"[SIMULATION] Basket weight is now {self._current_mock_weight:.3f} kg (-{removed_kg} kg)")
