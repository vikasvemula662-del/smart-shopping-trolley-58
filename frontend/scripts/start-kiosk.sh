#!/bin/bash

# Smart Shopping Trolley System - Raspberry Pi 4 Kiosk Startup Script
# Automatically disables screen timeout and launches Chromium fullscreen on Pi 4 display.

# Disable screen blanking / power management
xset s off
xset s noblank
xset -dpms

# Hide mouse cursor when idle
if command -v unclutter > /dev/null; then
    unclutter -idle 0.5 -root &
fi

# Wait for local web server to be active on port 3000
echo "Waiting for Smart Cart server to start on http://localhost:3000..."
until curl -s http://localhost:3000 > /dev/null; do
    sleep 1
done

# Launch Chromium browser in full-screen Kiosk mode
chromium-browser \
    --kiosk \
    --noerrdialogs \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --disable-features=Translate \
    --check-for-update-interval=31536000 \
    --autoplay-policy=no-user-gesture-required \
    http://localhost:3000/src/pages/User/index.html
