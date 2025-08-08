import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Sensor {
  id: string;
  sensorName: string;
  coordinates: {
    lat: number;
    long: number;
  };
}

const DEFAULT_LAT = 28.46727;
const DEFAULT_LNG = 76.89213;

export function MapDisplay() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const droneRef = useRef<L.Marker | null>(null);
  const lineRef = useRef<L.Polyline | null>(null);
  const [sensorCoords] = useState<[number, number]>([DEFAULT_LAT, DEFAULT_LNG]);

  useEffect(() => {
    if (mapRef.current && !leafletMapRef.current) {
      const map = L.map(mapRef.current).setView([DEFAULT_LAT, DEFAULT_LNG], 17);
      leafletMapRef.current = map;

      const streetMap = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution: "&copy; OpenStreetMap contributors",
        }
      );

      const satelliteMap = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles © Esri",
        }
      );

      satelliteMap.addTo(map);

      L.control
        .layers(
          {
            "Street Map": streetMap,
            "Satellite Map": satelliteMap,
          },
          undefined,
          { collapsed: false }
        )
        .addTo(map);

      requestAnimationFrame(() => map.invalidateSize());
    }
  }, []);

  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    // Setup drone icon
    const icon = L.icon({
      iconUrl: "/drone.png",
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    // Place drone at default/sensor coords if not placed
    if (!droneRef.current) {
      droneRef.current = L.marker(sensorCoords, { icon }).addTo(map);
    }

    // Draw initial path polyline
    if (!lineRef.current) {
      lineRef.current = L.polyline([sensorCoords], { color: "blue" }).addTo(
        map
      );
    }

    // Setup WebSocket
    const ws = new WebSocket("ws://localhost:8000/ws/coordinates");

    ws.onopen = () => {
      console.log("✅🤪🤙🏻 WebSocket connected");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const lat = data.lat;
        const lng = data.long;
        const newPos: [number, number] = [lat, lng];

        if (droneRef.current) {
          droneRef.current.setLatLng(newPos);
        }

        if (lineRef.current) {
          const existingPoints = lineRef.current.getLatLngs();
          lineRef.current.setLatLngs([...existingPoints, newPos]);
        }

        map.setView(newPos);
      } catch (err) {
        console.error("❌ WebSocket message error:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("❌ WebSocket error:", err);
    };

    ws.onclose = (event) => {
      console.warn(
        `🔌 WebSocket closed: code=${event.code}, reason=${event.reason}`
      );
    };

    return () => {
      ws.close();
    };
  }, [sensorCoords]);

  return (
    <div className="w-full h-screen p-4">
      <div
        ref={mapRef}
        id="leaflet-map"
        className="w-full h-full rounded-lg border shadow"
      />
    </div>
  );
}
