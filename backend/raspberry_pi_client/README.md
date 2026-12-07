# Raspberry Pi 4 Client - Smart Shopping Trolley

This module runs on the **Raspberry Pi 4** mounted on the shopping trolley.

> [!IMPORTANT]
> The Raspberry Pi **NEVER** connects to MySQL directly.
> ALL communication is done strictly over Wi-Fi / HTTP REST API with the Windows Laptop backend.

---

## 1. Hardware Connections (Raspberry Pi 4)

### A. HX711 Load Cell Amplifier
| HX711 Pin | Raspberry Pi 4 Pin | Description |
|-----------|--------------------|-------------|
| VCC | Pin 2 or 4 (5V) | Power |
| GND | Pin 6, 9, 14, 20 (GND) | Ground |
| DT (Data) | GPIO 5 (Pin 29) | Serial Data Output |
| SCK (Clock)| GPIO 6 (Pin 31) | Serial Clock Input |

### B. Camera
- Connect the **Raspberry Pi Camera Module** (Ribbon Cable into CSI port) OR standard **USB Webcam** into USB 3.0 port.

### C. 7-inch LCD Touchscreen
- Connect via **DSI ribbon cable** or standard **HDMI + USB Touch** cable.

---

## 2. Configuration (`config.py`)

Open `config.py` and set your Windows laptop's IP address:
```python
# Check your laptop IPv4 address by running 'ipconfig' on Windows
BACKEND_URL = "http://192.168.1.100:8000"

TROLLEY_ID = "TROLLEY-001"
PI_ID = "PI-001"
```

You can also pass it as an environment variable without modifying code:
```bash
export BACKEND_URL="http://192.168.1.15:8000"
export TROLLEY_ID="TROLLEY-001"
```

---

## 3. Installation & Setup on Raspberry Pi 4

1. Update packages:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y python3-pip python3-opencv python3-venv git
   ```

2. Create virtual environment and install requirements:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

3. To install YOLO & hardware drivers (optional for real hardware):
   ```bash
   pip install ultralytics RPi.GPIO
   ```

---

## 4. Running the Client

### A. Interactive / Simulation Mode (Works anywhere, even without hardware!):
```bash
python main.py
```
This launches the interactive terminal menu where you can test item detection, load cell weight checking, indoor navigation, checkout, and exit verification!

### B. Auto-Start on Boot (systemd service)
Create a service file:
```bash
sudo nano /etc/systemd/system/smart-trolley.service
```
Paste:
```ini
[Unit]
Description=Smart Shopping Trolley Client
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/smart-trolley-backend/raspberry_pi_client
Environment="BACKEND_URL=http://192.168.1.100:8000"
ExecStart=/home/pi/smart-trolley-backend/raspberry_pi_client/venv/bin/python main.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```
Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable smart-trolley.service
sudo systemctl start smart-trolley.service
```
