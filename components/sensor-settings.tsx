"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SensorSettingsProps {
  addSensorLat: number;
  addSensorLng: number;
  disableLatLng?: boolean;
  setSensorAddSuccess: (success: boolean) => void;
}

export function SensorSettings({
  addSensorLat,
  addSensorLng,
  disableLatLng = false,
  setSensorAddSuccess,
}: SensorSettingsProps) {
  const [sensorName, setSensorName] = useState("");
  const [sensorId, setSensorId] = useState("");
  const [areaId, setAreaId] = useState("");

  const handleSubmit = async () => {
    // In a real application, you would send this data to your backend
    console.log("Submitting sensor:", {
      name: sensorName,
      sensor_id: sensorId,
      area_id: areaId,
      latitude: addSensorLat,
      longitude: addSensorLng,
    });

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    // For demonstration, assume success
    setSensorAddSuccess(true);
    setSensorName("");
    setSensorId("");
    setAreaId("");
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sensor Settings</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="sensor-name">Sensor Name</Label>
          <Input
            id="sensor-name"
            value={sensorName}
            onChange={(e) => setSensorName(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sensor-id">Sensor ID</Label>
          <Input
            id="sensor-id"
            value={sensorId}
            onChange={(e) => setSensorId(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="area-id">Area ID</Label>
          <Input
            id="area-id"
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              value={addSensorLat.toFixed(6)}
              disabled={disableLatLng}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              value={addSensorLng.toFixed(6)}
              disabled={disableLatLng}
            />
          </div>
        </div>
        <Button onClick={handleSubmit}>Save Sensor</Button>
      </CardContent>
    </Card>
  );
}
