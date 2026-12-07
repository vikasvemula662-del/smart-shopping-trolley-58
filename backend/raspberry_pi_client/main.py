"""
main.py - Raspberry Pi 4 Client Application.
Orchestrates Camera, YOLO Detector, Load Cell, LCD Display,
and communicates exclusively with the Windows Laptop FastAPI Backend.
"""
import sys
import time
import logging
import threading

import api_client
import lcd
from camera import CameraManager
from yolo_detector import YOLODetector
from load_cell import LoadCellManager
from config import BACKEND_URL, TROLLEY_ID, HEARTBEAT_INTERVAL

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger("SmartTrolleyClient")


class SmartTrolleyController:
    def __init__(self):
        logger.info(f"Initializing Smart Trolley Client for {TROLLEY_ID}")
        logger.info(f"Target Backend: {BACKEND_URL}")

        self.camera = CameraManager()
        self.detector = YOLODetector()
        self.load_cell = LoadCellManager()

        self.session_id = None
        self.active_order_id = None
        self.previous_basket_weight = 0.0
        self._running = True
        self._heartbeat_thread = None

    def start_heartbeat_loop(self):
        """Runs periodic heartbeat in a background daemon thread."""
        def _loop():
            while self._running:
                try:
                    res = api_client.send_heartbeat(
                        battery_level=95.0,
                        camera_ok=not self.camera.mock,
                        load_cell_ok=not self.load_cell.mock,
                        lcd_ok=True
                    )
                    if res:
                        logger.debug(f"Heartbeat sent successfully: {res.get('status')}")
                except Exception as e:
                    logger.warning(f"Heartbeat error: {e}")
                time.sleep(HEARTBEAT_INTERVAL)

        self._heartbeat_thread = threading.Thread(target=_loop, daemon=True)
        self._heartbeat_thread.start()
        logger.info(f"Heartbeat loop started (every {HEARTBEAT_INTERVAL}s).")

    def initialize_session(self, user_id=None):
        """Initializes or resets a cart session with the backend."""
        logger.info("Connecting to backend server...")
        health = api_client.health_check()
        if not health:
            lcd.show_error("Backend unreachable! Check Wi-Fi & Laptop IP.")
            logger.error(f"Cannot reach backend at {BACKEND_URL}. Please check network.")
            return False

        logger.info(f"Backend status: {health.get('status', 'OK')}")

        # Zero load cell for new session
        self.load_cell.tare()
        self.previous_basket_weight = 0.0

        # Start cart session via API
        cart_res = api_client.start_cart(user_id=user_id)
        if cart_res:
            self.session_id = cart_res.get("session_id") or cart_res.get("id")
            logger.info(f"Cart session active: {self.session_id}")
            lcd.show_cart([], 0.0)
            return True
        else:
            lcd.show_error("Failed to start cart session.")
            return False

    def handle_product_added(self, detected_class, item_weight_kg, product_id=None):
        """
        Processes a detected item placed in the trolley:
        1. Logs YOLO detection to backend
        2. Logs load cell weight reading to backend
        3. Adds item to backend cart session with weight verification
        4. Updates LCD screen
        """
        logger.info(f"Processing item: class='{detected_class}', measured_weight={item_weight_kg:.3f} kg")

        # 1. Report detection
        api_client.send_yolo_detection(detected_class, confidence=0.92)

        # 2. Report weight
        api_client.send_weight_reading(item_weight_kg, session_id=self.session_id, product_id=product_id)

        # 3. Add to cart on backend
        target_pid = product_id if product_id is not None else 1
        res = api_client.add_product_to_cart(
            session_id=self.session_id,
            product_id=target_pid,
            quantity=1,
            measured_weight=item_weight_kg
        )

        if not res:
            lcd.show_error("Failed to add item to cart.")
            return False

        # Check for weight discrepancy / alert
        weight_verified = res.get("weight_verified", True)
        if not weight_verified:
            msg = res.get("weight_message", "Weight mismatch detected!")
            logger.warning(f"Weight verification warning: {msg}")
            lcd.show_error(f"Weight Alert: {msg}")

        # Update cart display
        updated_cart = api_client.get_cart(self.session_id)
        if updated_cart:
            items = updated_cart.get("items", [])
            total = updated_cart.get("total_amount", 0.0)
            lcd.show_cart(items, total)
        return True

    def handle_checkout(self):
        """Performs checkout and generates payment QR."""
        if not self.session_id:
            logger.warning("No active session to checkout.")
            return None

        logger.info("Initiating checkout...")
        order_res = api_client.checkout_cart(self.session_id)
        if not order_res:
            lcd.show_error("Checkout failed.")
            return None

        order_id = order_res.get("order_id") or order_res.get("id")
        order_number = order_res.get("order_number", f"ORD-{order_id}")
        total_amount = order_res.get("total_amount", 0.0)
        self.active_order_id = order_id

        # Generate payment QR
        pay_res = api_client.create_payment(order_id)
        qr_ref = pay_res.get("qr_code_url") or f"UPI-PAY://ORD-{order_id}"
        payment_id = pay_res.get("payment_id") or pay_res.get("id")

        lcd.show_payment(order_number, total_amount, qr_ref)
        logger.info(f"Payment created. ID: {payment_id}, Order: {order_number}, Amount: Rs.{total_amount}")
        return order_id

    def handle_navigation(self, destination_node_id):
        """Calculates Dijkstra shortest path and shows route on LCD."""
        logger.info(f"Calculating route to node {destination_node_id}...")
        route = api_client.get_navigation_route(start_node=1, dest_node=destination_node_id)
        if route and "steps" in route:
            steps = route["steps"]
            for step in steps:
                direction = step.get("direction", "Go Straight")
                dist = step.get("distance", 0)
                desc = step.get("instruction", "")
                lcd.show_navigation(direction, dist, desc)
                time.sleep(1.5)
        else:
            lcd.show_error("Route could not be calculated.")

    def handle_exit_gate(self):
        """Simulates exit gate verification check."""
        if not self.active_order_id:
            lcd.show_exit_status(False, "No paid order found!")
            return

        logger.info(f"Verifying exit for Order {self.active_order_id}...")
        exit_res = api_client.verify_exit(self.active_order_id)
        if exit_res and exit_res.get("allowed"):
            lcd.show_exit_status(True, "Gate opening. Thank you for shopping!")
        else:
            reason = exit_res.get("reason", "Payment verification failed") if exit_res else "Verification Error"
            lcd.show_exit_status(False, reason)

    def interactive_menu(self):
        """Interactive terminal menu for demonstrations and test runs."""
        print("=" * 60)
        print("    SMART SHOPPING TROLLEY - RASPBERRY PI 4 CLIENT    ")
        print("=" * 60)

        if not self.initialize_session():
            print("\nCould not initialize session with backend.")
            print(f"Check that FastAPI backend is running at: {BACKEND_URL}")
            return

        self.start_heartbeat_loop()

        while True:
            print("\n[MENU]")
            print("1. Simulate Item Detection (Camera + Load Cell)")
            print("2. View Current Cart")
            print("3. Navigate to Product / Aisle")
            print("4. Checkout & Generate QR Payment")
            print("5. Verify Exit at Gate")
            print("6. Send Manual Heartbeat")
            print("0. Exit")
            choice = input("Select an option (0-6): ").strip()

            if choice == "1":
                print("\nAvailable Demo Products:")
                print("  1. Milk Packet (500ml - 0.510 kg - Rs. 32.00)")
                print("  2. Bread (400g - 0.400 kg - Rs. 45.00)")
                print("  3. Butter (100g - 0.100 kg - Rs. 58.00)")
                print("  4. Apple Pack (1kg - 1.020 kg - Rs. 160.00)")
                p_choice = input("Choose product (1-4): ").strip()
                catalog = {
                    "1": ("milk_packet", 0.510, 1),
                    "2": ("bread_whole_wheat", 0.400, 2),
                    "3": ("butter_salted", 0.100, 3),
                    "4": ("apples_royal_gala", 1.020, 4)
                }
                if p_choice in catalog:
                    cname, weight, pid = catalog[p_choice]
                    self.load_cell.simulate_add_weight(weight)
                    self.handle_product_added(cname, weight, product_id=pid)
                else:
                    print("Invalid product choice.")

            elif choice == "2":
                cart = api_client.get_cart(self.session_id)
                if cart:
                    items = cart.get("items", [])
                    total = cart.get("total_amount", 0.0)
                    lcd.show_cart(items, total)

            elif choice == "3":
                dest = input("Enter destination node ID (e.g. 3 for Dairy, 5 for Bakery): ").strip()
                try:
                    self.handle_navigation(int(dest))
                except ValueError:
                    print("Please enter a valid node integer ID.")

            elif choice == "4":
                self.handle_checkout()

            elif choice == "5":
                self.handle_exit_gate()

            elif choice == "6":
                res = api_client.send_heartbeat(battery_level=92.0)
                print(f"Heartbeat response: {res}")

            elif choice == "0":
                print("Stopping client...")
                self._running = False
                break
            else:
                print("Invalid option.")


if __name__ == "__main__":
    controller = SmartTrolleyController()
    controller.interactive_menu()
