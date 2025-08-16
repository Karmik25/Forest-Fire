import paho.mqtt.client as mqtt
import ssl
import json
import time
import random

# MQTT Credentials & Configuration
BROKER_HOST = "85ad5e2bc01647b994c1740438b3c4f8.s1.eu.hivemq.cloud"
BROKER_PORT = 8883
USERNAME = "hivemq.webclient.1753169368616"
PASSWORD = "EB<0!.*im5AyDCFarb12"
TOPIC = "drone/coordinates"

# Starting GPS coordinates
latitude = 28.46727
longitude = 76.89213

# Create MQTT client
client = mqtt.Client()
client.username_pw_set(USERNAME, PASSWORD)

# Configure SSL
client.tls_set(
    cert_reqs=ssl.CERT_REQUIRED,
    tls_version=ssl.PROTOCOL_TLS,
)
client.tls_insecure_set(False)  # Keep it True only for development (not recommended for production)

# Connect
client.connect(BROKER_HOST, BROKER_PORT, keepalive=60)
client.loop_start()

def simulate_movement(lat, long):
    # Small random movement
    lat += random.uniform(-0.00005, 0.00005)
    long += random.uniform(-0.00005, 0.00005)
    return lat, long

try:
    print("🚀 Starting drone simulation...")
    while True:
        latitude, longitude = simulate_movement(latitude, longitude)
        payload = {
            "lat": round(latitude, 8),
            "long": round(longitude, 8)
        }
        client.publish(TOPIC, json.dumps(payload))
        print("📡 Sent:", payload)
        time.sleep(1)
except KeyboardInterrupt:
    print("🛑 Simulation stopped by user.")
    client.loop_stop()
    client.disconnect()