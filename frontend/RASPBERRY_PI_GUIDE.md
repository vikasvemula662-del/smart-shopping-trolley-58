# 🍓 Raspberry Pi 4 Deployment & Autostart Guide

This guide provides step-by-step instructions for running the **AI & IoT Smart Shopping Trolley System** on a **Raspberry Pi 4** (Raspberry Pi OS 32-bit or 64-bit).

---

## 📋 Prerequisites

1. **Raspberry Pi 4** (2GB, 4GB, or 8GB model recommended)
2. **MicroSD Card** (16GB+ with Raspberry Pi OS installed)
3. **Display** (Touchscreen attached via HDMI / DSI or external Monitor)
4. **Internet connection** (Wi-Fi or Ethernet to download packages)
5. *(Optional)* **USB Barcode Scanner** or **ESP32 RFID Module**

---

## 🚀 Step 1: Install Node.js on Raspberry Pi 4

Open the terminal on your Raspberry Pi 4 (or connect via SSH) and run:

```bash
# Update package repositories
sudo apt update && sudo apt upgrade -y

# Install Node.js (v18 or v20 LTS recommended)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs git unclutter chromium-browser
```

Verify Node.js installation:
```bash
node -v
npm -v
```

---

## 📥 Step 2: Download & Setup the Project

1. Copy or clone the project directory to `/home/pi/smart-cart`:
   ```bash
   git clone https://github.com/your-username/smart-shopping-trolley.git /home/pi/smart-cart
   cd /home/pi/smart-cart
   ```

2. Install project dependencies:
   ```bash
   npm install
   ```

---

## 💻 Step 3: Running the Application

### Option A: Development Mode (Hot Reloading)
Runs Vite dev server with network interface binding so other devices on store Wi-Fi can connect:
```bash
npm run host
```
The server will output:
- **Local:** `http://localhost:3000`
- **Network:** `http://192.168.x.x:3000`

### Option B: Production Mode (Recommended for Cart Hardware)
Build optimized static assets and serve using the lightweight Node static server:
```bash
# Build production bundle
npm run build

# Start Node server
npm run serve:node
```

---

## ⚡ Step 4: Configure Background Auto-Start (Systemd)

To make the web server automatically start in the background whenever the Raspberry Pi 4 powers on:

1. Copy the systemd unit file:
   ```bash
   sudo cp scripts/smartcart.service /etc/systemd/system/
   ```

2. Reload systemd daemon and enable the service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable smartcart.service
   sudo systemctl start smartcart.service
   ```

3. Check service status:
   ```bash
   sudo systemctl status smartcart.service
   ```

---

## 📺 Step 5: Configure Fullscreen Touchscreen Kiosk Mode

If your Raspberry Pi 4 has a touch screen display mounted on the shopping trolley:

### For Raspberry Pi OS (X11 / LXDE Desktop):
1. Make the kiosk script executable:
   ```bash
   chmod +x /home/pi/smart-cart/scripts/start-kiosk.sh
   ```

2. Edit the LXDE autostart configuration file:
   ```bash
   mkdir -p ~/.config/lxsession/LXDE-pi
   nano ~/.config/lxsession/LXDE-pi/autostart
   ```

3. Add the following line at the end of the file:
   ```text
   @/home/pi/smart-cart/scripts/start-kiosk.sh
   ```

4. Save (`Ctrl+O`, `Enter`) and exit (`Ctrl+X`).

### For Raspberry Pi OS Bookworm (Wayland / Wayfire):
Edit `~/.config/wayfire.ini` and append under `[autostart]`:
```ini
[autostart]
smartcart_kiosk = /home/pi/smart-cart/scripts/start-kiosk.sh
```

---

## 🏷️ Step 6: USB Barcode Scanner & Hardware Integration

Standard **USB Barcode Scanners** function automatically as HID keyboard input devices on Raspberry Pi 4:
- When a product barcode is scanned, the scanner automatically inputs digits followed by `Enter`.
- The Smart Cart User App listens for barcode input and automatically adds the item to the cart tally!

---

## 🌐 Step 7: Store Admin Remote Monitoring

Store administrators can open the **Store Admin Dashboard** from any PC, tablet, or smartphone connected to the same store Wi-Fi network by visiting:

```text
http://<RASPBERRY_PI_IP>:3000/src/pages/Admin/admin.html
```
*(Replace `<RASPBERRY_PI_IP>` with your Pi's IP address, e.g., `192.168.1.105`)*
