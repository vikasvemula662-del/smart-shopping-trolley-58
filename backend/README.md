# Smart Shopping Trolley System - Backend & IoT Architecture

[![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-009688.svg?logo=fastapi)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg?logo=python)](https://python.org)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1.svg?logo=mysql)](https://mysql.com)
[![Raspberry%20Pi](https://img.shields.io/badge/Raspberry%20Pi-4-C51A4A.svg?logo=raspberry-pi)](https://raspberrypi.org)

A complete, production-grade backend server and Raspberry Pi 4 IoT client designed for a final-year engineering project:
**"Smart Shopping Trolley System with Indoor Navigation, Automatic Product Detection, Weight Verification, Automatic Billing, QR Payment and Exit Verification."**

---

### Project Quick Reference
- **Frontend Location:** `..\frontend` (Port 3000)
- **Backend Location:** `.` (Port 8000)
- **Database:** MySQL `smart_trolley_db` (Port 3306)
- **Start Backend:** `.\.venv\Scripts\python.exe run.py` (or `python run.py`)
- **Start Frontend:** `cd ..\frontend; npm run dev`
- **Current Status:** Backend active, MySQL connected & seeded, Frontend connected to Products API.

---
## 1. System Architecture

```text
+-----------------------------------------------------------------------------------+
|                            SMART TROLLEY HARDWARE                                 |
|                               (Raspberry Pi 4)                                    |
|                                                                                   |
|  +--------------------+   +-----------------------+   +------------------------+  |
|  |   Camera Module    |   |  Load Cell + HX711    |   |  7" LCD Touchscreen    |  |
|  |  (YOLO Detection)  |   |  (Weight Measurement) |   |  (Cart, UI, Nav, QR)   |  |
|  +---------+----------+   +-----------+-----------+   +-----------+------------+  |
|            |                          |                           |               |
|            +--------------------------+---------------------------+               |
|                                       |                                           |
|                     raspberry_pi_client / main.py                                 |
+---------------------------------------+-------------------------------------------+
                                        |
                                        | Wi-Fi (HTTP REST API)
                                        | (The Pi NEVER connects to MySQL directly)
                                        v
+-----------------------------------------------------------------------------------+
|                              WINDOWS LAPTOP                                       |
|                                                                                   |
|  FastAPI Backend (Host: 0.0.0.0:8000)                                             |
|  +-----------------------------------------------------------------------------+  |
|  | - Auth Router (JWT, User Accounts)                                          |  |
|  | - IoT Router (Heartbeat, Weight Ingestion, YOLO Detection Logs)             |  |
|  | - Cart Router (Add Item, Weight Tolerance Validation, Auto-Billing)         |  |
|  | - Navigation Router (Dijkstra Shortest Path across Aisle Nodes)              |  |
|  | - Payment Router (Dynamic QR Generation & Verification)                     |  |
|  | - Exit Gate Router (Barrier Clearance & Theft Prevention)                   |  |
|  | - Admin Router (Live Dashboard Metrics, Alerts & Trolley Tracking)          |  |
|  +-------------------------------------+---------------------------------------+  |
|                                        |                                          |
|                                        | SQLAlchemy ORM                           |
|                                        v                                          |
|  MySQL Database (smart_trolley_db)                                                |
|  +-----------------------------------------------------------------------------+  |
|  | users, trolleys, products, categories, carts, cart_items, orders,           |  |
|  | order_items, payments, exit_verifications, navigation_nodes, edges, logs     |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Directory Structure

```text
smart-trolley-backend/
├── app/
│   ├── core/                  # Configuration, JWT security & auth dependencies
│   │   ├── config.py
│   │   ├── security.py
│   │   └── dependencies.py
│   ├── database/              # SQLAlchemy database engine and session setup
│   │   ├── base.py
│   │   └── database.py
│   ├── models/                # SQLAlchemy database models (14 tables)
│   │   ├── user.py, trolley.py, product.py, category.py
│   │   ├── cart.py, cart_item.py, order.py, order_item.py
│   │   ├── payment.py, exit_verification.py, sensor_log.py
│   │   └── navigation_node.py, navigation_edge.py, product_detection.py
│   ├── schemas/               # Pydantic validation schemas for all requests/responses
│   │   ├── auth.py, user.py, trolley.py, product.py, category.py
│   │   ├── cart.py, order.py, payment.py, exit_verification.py
│   │   └── navigation.py, sensor.py
│   ├── services/              # Business logic & algorithms
│   │   ├── cart_service.py         # Item adding & weight tolerance validation
│   │   ├── billing_service.py      # Subtotal, tax/GST, discount computation
│   │   ├── navigation_service.py   # Dijkstra shortest path indoor routing
│   │   ├── payment_service.py      # QR code generation & payment confirmation
│   │   ├── verification_service.py # Exit gate security checks
│   │   └── product_service.py      # Product lookup & barcode/YOLO queries
│   ├── routers/               # FastAPI REST endpoints
│   │   ├── auth.py, users.py, trolleys.py, products.py, categories.py
│   │   ├── cart.py, orders.py, payments.py, navigation.py
│   │   ├── iot.py, exit_verification.py, admin.py
│   │   └── main.py            # App assembly and CORS middleware
├── alembic/                   # Database migrations
├── raspberry_pi_client/       # IoT client software for Raspberry Pi 4
│   ├── config.py              # Laptop IP and Trolley ID configuration
│   ├── api_client.py          # Clean HTTP client talking to FastAPI
│   ├── camera.py              # Camera capture & simulation module
│   ├── yolo_detector.py       # YOLOv8 inference & detection module
│   ├── load_cell.py           # HX711 weight sensor driver & smoothing
│   ├── lcd.py                 # 7-inch LCD display formatting
│   ├── main.py                # Main hardware loop & interactive menu
│   ├── requirements.txt       # Raspberry Pi dependencies
│   └── README.md              # Hardware wiring and setup guide
├── tests/                     # Pytest automated test suite
├── seed.py                    # Populates sample store, products, and map nodes
├── run.py                     # Entry point script to start Uvicorn server
├── requirements.txt           # Python backend dependencies
├── .env                       # Environment configuration file
└── README.md                  # This documentation
```

---

## 3. Quick Start Guide for Windows Laptop

### Prerequisites
- **Python 3.10+** installed on Windows.
- **MySQL Server 8.0+** (or XAMPP MySQL) running on localhost.

### Step 1: Clone or Navigate to the Backend Directory
```powershell
cd C:\path\to\smart-shopping-trolley-58\backend
```

### Step 2: Create and Activate Virtual Environment
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### Step 3: Install Backend Dependencies
```powershell
pip install -r requirements.txt
```

### Step 4: Configure Database (`.env`)
Create database in MySQL Workbench or CLI:
```sql
CREATE DATABASE smart_trolley_db;
```

Update your `.env` file with your MySQL root password:
```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/smart_trolley_db
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
WEIGHT_TOLERANCE_PERCENTAGE=5.0
```

### Step 5: Seed Sample Data
Initialize database tables, default categories, demo products, trolley records, and indoor map graph:
```powershell
python seed.py
```

### Step 6: Start FastAPI Server
```powershell
python run.py
```
Or with Uvicorn:
```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
> [!TIP]
> Binding to `0.0.0.0` allows devices on your Wi-Fi network (like the Raspberry Pi 4) to connect using your laptop's IP address (e.g. `http://192.168.1.100:8000`).

---

## 4. Interactive API Documentation

Once the server is running, open in any browser:
- **Swagger UI (Interactive Docs):** [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc (Detailed Schema Docs):** [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Server Health Check:** [http://localhost:8000/health](http://localhost:8000/health)

---

## 5. Key Modules & Algorithm Implementation

### A. Automatic Product Detection & Weight Verification
1. Camera captures the product placed into trolley.
2. YOLO model outputs detected class (e.g. `milk_packet`).
3. Load cell reads the weight change: $\Delta W = W_{\text{new}} - W_{\text{prev}}$.
4. Backend checks catalog expected weight $W_{\text{exp}}$:
   $$| \Delta W - W_{\text{exp}} | \le \text{tolerance} \times W_{\text{exp}}$$
5. If verified, the product is added to the cart. If a discrepancy exists (e.g. barcode swapped with heavier item), a security alert is recorded and displayed on LCD.

### B. Indoor Navigation (Dijkstra Shortest Path)
- Supermarket layout is modeled as a weighted graph ($V, E$) where nodes represent aisle intersections, shelves, and checkout zones.
- When customer selects a product or category on the trolley display:
  `POST /api/navigation/route` runs Dijkstra's algorithm to compute the shortest turn-by-turn path with distances and human-readable directions (e.g. "Turn left at Aisle 2, shelf 4 on right").

### C. Automatic Billing & QR Payment
- As items are added/removed, the billing engine recalculates tax, subtotal, and discounts in real-time.
- Checkout generates an Order and dynamic UPI/Card QR code payload:
  `POST /api/payments/create` returns payment URL / QR reference.
- Once completed, payment status transitions to `COMPLETED`.

### D. Exit Gate Verification
- Customer arrives at exit gate and scans the generated checkout receipt / RFID token.
- Gate controller sends:
  `POST /api/exit/verify`
- System verifies that:
  1. Order is fully paid.
  2. Total physical cart weight matches final order manifest.
  3. No unverified items remain in the trolley.
- Gate barrier opens automatically if verified; otherwise sounds buzzer and alerts staff.

---

## 6. Running Tests

Run the comprehensive automated test suite:
```powershell
pytest -v
```
