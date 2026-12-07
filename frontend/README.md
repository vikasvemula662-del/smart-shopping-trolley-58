# AI & IoT Based Smart Shopping Trolley System

A modern, professional, and responsive Smart Shopping Trolley application featuring an automatic billing system and a real-time Store Admin Dashboard. Designed as a B.Tech final-year project demonstration.

---

## 📖 Project Overview

This project aims to revolutionize the retail shopping experience by integrating IoT sensors with an intelligent checkout system. When a customer adds items to their smart trolley, the built-in system automatically scans the barcodes, updates the cart tally, keeps a running total, and applies valid discount coupons. 

The **Store Admin Dashboard** allows the store management team to monitor active trolleys, view real-time shopping sessions, track inventory status, manage orders, and analyze store analytics.

---

## ⚡ Features

### 👤 User Application (Shopping Portal)
* **Automatic Item Scanning**: Simulates sensor-based product addition and removal.
* **Live Budget Tracker**: Visual budget bar that alerts users as they approach their budget limit.
* **Coupon Discounts**: Apply active coupon codes directly to the billing receipt.
* **Loyalty Reward Points**: Automatically earn and track loyalty reward points based on checkout value.
* **Digital Self-Checkout**: Generate detailed digital invoice receipts with UPI, Card, or Cash billing simulation.

### 🛡️ Store Admin Dashboard (Management Portal)
* **Trolley IoT Monitoring**: Real-time connected/offline status, battery level indicators, and location tracking.
* **Product Database**: Complete product listing with category filters and price checks.
* **Inventory Tracking**: Stock levels monitoring with automated alerts for low stock or out-of-stock items.
* **Order Management**: Status tracking for active checkouts (Pending, Completed, Cancelled).
* **Store Analytics**: Peak hour traffic trends, customer payment method charts, and category metrics.

---

## 🛠️ Technologies Used

* **Frontend**: HTML5, Vanilla JavaScript (ES6+), CSS3 (Material UI theme spacing and transitions)
* **Libraries**: Chart.js (v4.4.0) for lightweight and fully interactive graphs
* **Build Tool**: Vite (v5.0) for high-performance development serving and compilation
* **Server Fallback**: PowerShell-based lightweight HTTP listener for native offline execution

---

## 📂 Project Structure

```text
smart-cart/
│
├── public/                 # Static assets folder (icons, logos)
├── src/
│   └── pages/              # Modular application page directories
│       ├── User/           # Customer Shopping Application
│       │   ├── index.html
│       │   ├── app.js
│       │   └── styles.css
│       ├── Admin/          # Management Store Admin Portal
│       │   ├── admin.html
│       │   ├── admin.js
│       │   └── admin.css
│       └── NexCart/        # Alternate minimal design demonstration
│           ├── index.html
│           ├── app.js
│           └── styles.css
│
├── index.html              # Core Portal Landing Page (Role Selector)
├── package.json            # NPM scripts & dev server configuration
├── vite.config.js          # Multi-page routing build config
├── serve.ps1               # Lightweight PowerShell development server script
├── .gitignore              # Files to ignore on git commits
├── .env.example            # Environment variables template
├── LICENSE                 # Project license file (MIT License)
└── README.md               # Documentation guide
```

---

## 🚀 Installation & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v16 or higher recommended)
* *Or* Windows PowerShell (for running the offline server without Node.js)

### Setup Steps
1. Clone the repository to your local system:
   ```bash
   git clone https://github.com/your-username/smart-shopping-trolley.git
   ```
2. Navigate to the project directory:
   ```bash
   cd smart-shopping-trolley
   ```
3. Install the development server dependencies:
   ```bash
   npm install
   ```

---

## 💻 How to Run

### Method 1: Using Node.js & Vite (Recommended)
To run the high-performance local development server with hot-module reloading:
```bash
npm run dev
```
The application will automatically open in your browser at **`http://localhost:3000`**.

### Method 2: Running on Raspberry Pi 4
For deployment on a Raspberry Pi 4 (smart shopping trolley hardware or store server):
```bash
npm run host          # Development with Wi-Fi network host binding (0.0.0.0:3000)
npm run build && npm run serve:node   # Production mode
```
Refer to [RASPBERRY_PI_GUIDE.md](RASPBERRY_PI_GUIDE.md) for autostart service (`systemd`) & Chromium touchscreen Kiosk mode setup.

### Method 3: Windows Offline Execution (Without Node.js)
If Node.js is not installed, you can launch the lightweight local server natively on Windows by double-clicking `serve.ps1` or running the command below in PowerShell:
```powershell
npm run serve
```

---

## 📈 Future Enhancements

* **Hardware Integration**: Connect RFID/barcode physical scanners using ESP32 or Raspberry Pi.
* **Database Backend**: Integrate Firebase or MongoDB for permanent database storage of sales history.
* **AI Product Recommendations**: Implement collaborative filtering algorithms to recommend related products to users.
* **Indoor Localization**: Use Bluetooth Low Energy (BLE) beacons for real-time trolley positioning inside the store.

---

## 📸 Screenshots

*(Placeholder sections to add project demonstration images before publishing)*

| Role Selection Portal | Store Admin Dashboard |
| --- | --- |
| ![Role Selection](https://via.placeholder.com/600x400.png?text=Role+Selection+Page+Demo) | ![Admin Dashboard](https://via.placeholder.com/600x400.png?text=Store+Admin+Dashboard+Demo) |

---

## 📄 License

This project is licensed under the **MIT License**. Refer to the [LICENSE](LICENSE) file for complete details.
