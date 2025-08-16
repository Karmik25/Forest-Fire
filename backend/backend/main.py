import os
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import paho.mqtt.client as mqtt
import logging
from datetime import datetime

# --- Logging Setup ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)

DRONE_DB_FILE = "drones.json"
MQTT_BROKER = "85ad5e2bc01647b994c1740438b3c4f8.s1.eu.hivemq.cloud"
MQTT_PORT = 8883
MQTT_TOPIC = "drone/coordinates"
MQTT_USERNAME = "hivemq.webclient.1753169368616"
MQTT_PASSWORD = "EB<0!.*im5AyDCFarb12"

class DroneCreate(BaseModel):
    id: str
    name: str

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def load_drones():
    if not os.path.exists(DRONE_DB_FILE):
        logging.info(f"{DRONE_DB_FILE} not found. Returning empty drone list.")
        return []
    with open(DRONE_DB_FILE, "r") as f:
        drones = json.load(f)
        logging.info(f"Loaded drones from {DRONE_DB_FILE}: {drones}")
        return drones

def save_drones(drones):
    with open(DRONE_DB_FILE, "w") as f:
        json.dump(drones, f)
    logging.info(f"Saved drones to {DRONE_DB_FILE}: {drones}")

@app.post("/drones")
def add_drone(drone: DroneCreate):
    logging.info(f"Received request to add drone: {drone}")
    drones = load_drones()
    # Prevent duplicate IDs
    if any(d["id"] == drone.id for d in drones):
        logging.warning(f"Drone with ID {drone.id} already exists.")
        return {"error": "Drone with this ID already exists."}
    drones.append({"id": drone.id, "name": drone.name})
    save_drones(drones)
    logging.info(f"Drone added: {drone}")
    return {"id": drone.id, "name": drone.name}

@app.get("/drones")
def get_drones():
    drones = load_drones()
    logging.info(f"Returning drone list: {drones}")
    return drones

# --- MQTT to WebSocket bridge ---

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []
        self.latest_data = None

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logging.info(f"WebSocket client connected: {websocket.client}")
        if self.latest_data:
            await websocket.send_text(self.latest_data)
            logging.info(f"Sent latest data to new client: {self.latest_data}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logging.info(f"WebSocket client disconnected: {websocket.client}")

    async def broadcast(self, message: str):
        self.latest_data = message
        logging.info(f"Broadcasting data to {len(self.active_connections)} clients: {message}")
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
                logging.info(f"Sent data to {connection.client}: {message}")
            except Exception as e:
                logging.error(f"Error sending data to {connection.client}: {e}")

manager = ConnectionManager()

@app.websocket("/ws/coordinates")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await asyncio.sleep(60)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        logging.info("WebSocketDisconnect caught, client removed.")

def on_mqtt_message(client, userdata, msg):
    payload = msg.payload.decode()
    logging.info(f"Received MQTT message on topic '{msg.topic}': {payload}")
    try:
        asyncio.run(manager.broadcast(payload))
        logging.info(f"Broadcasted MQTT data to WebSocket clients: {payload}")
    except Exception as e:
        logging.error(f"Error broadcasting MQTT data: {e}")

def start_mqtt():
    logging.info("Starting MQTT client...")
    mqtt_client = mqtt.Client()
    mqtt_client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)
    mqtt_client.tls_set()
    mqtt_client.connect(MQTT_BROKER, MQTT_PORT, 60)
    mqtt_client.subscribe(MQTT_TOPIC)
    mqtt_client.on_message = on_mqtt_message
    mqtt_client.loop_start()
    logging.info(f"MQTT client connected to {MQTT_BROKER}:{MQTT_PORT}, subscribed to '{MQTT_TOPIC}'.")

import threading
threading.Thread(target=start_mqtt, daemon=True).start()



# uvicorn main:app --host 0.0.0.0 --port 8000 --reload