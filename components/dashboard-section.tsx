"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Maximize, Minimize } from "lucide-react";
import { MapDisplay } from "@/components/map-display";
import type { Drone } from "@/app/page";

interface Sensor {
  __v: number;
  _id: string;
  area_id: string;
  latitude: number;
  longitude: number;
  name: string;
  sensor_id: string;
}

interface DashboardSectionProps {
  drones: Drone[];
}

export function DashboardSection({ drones }: DashboardSectionProps) {
  const [selectedDroneId, setSelectedDroneId] = useState<string | null>(null);
  const [isDetectionStarted, setIsDetectionStarted] = useState(false);
  const [enlargedView, setEnlargedView] = useState<"map" | "feed" | null>(null);
  const [currentSensor, setCurrentSensor] = useState<Sensor | null>(null);

  const handleStartDetection = () => {
    setIsDetectionStarted(true);
    console.log(`Starting detection with drone: ${selectedDroneId}`);
  };

  const handleStopDetection = () => {
    setIsDetectionStarted(false);
    console.log("Stopping detection");
  };

  const handleEnlarge = (view: "map" | "feed") => {
    setEnlargedView(view);
  };

  const handleMinimize = () => {
    setEnlargedView(null);
  };

  const isDroneSelected = selectedDroneId !== null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          onClick={
            isDetectionStarted ? handleStopDetection : handleStartDetection
          }
          disabled={!isDroneSelected}
        >
          {isDetectionStarted ? "Stop Detection" : "Start Detection"}
        </Button>
        <Select
          onValueChange={setSelectedDroneId}
          disabled={drones.length === 0}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue
              placeholder={
                drones.length > 0 ? "Select a drone" : "No drones available"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {drones.map((drone) => (
              <SelectItem key={drone.id} value={drone.id}>
                {drone.name} (ID: {drone.id})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {currentSensor && (
        <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
          Selected Sensor: {currentSensor.name} (Lat:{" "}
          {currentSensor.latitude.toFixed(4)}, Lng:{" "}
          {currentSensor.longitude.toFixed(4)})
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentSensor(null)}
            className="ml-4"
          >
            Clear
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
        {/* Map Section */}
        {(enlargedView === "map" || enlargedView === null) && (
          <div
            className={`relative border rounded-lg overflow-hidden ${
              enlargedView === "map" ? "col-span-full" : ""
            }`}
          >
            <MapDisplay
              setCurrentSensor={setCurrentSensor}
              isEnlarged={enlargedView === "map"}
              onEnlarge={() => handleEnlarge("map")}
              onMinimize={handleMinimize}
            />
            {/* The enlarge/minimize buttons are now part of MapDisplay's props, but the overall layout control remains here */}
            {isDetectionStarted && selectedDroneId && (
              <div className="absolute bottom-2 left-2 text-sm text-gray-600 dark:text-gray-300 z-[1001]">
                Map data for:{" "}
                {drones.find((d) => d.id === selectedDroneId)?.name}
              </div>
            )}
          </div>
        )}

        {/* Video Feed Section */}
        {(enlargedView === "feed" || enlargedView === null) && (
          <div
            className={`relative border rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${
              enlargedView === "feed" ? "col-span-full" : ""
            }`}
          >
            <h2 className="text-xl font-semibold text-gray-500 dark:text-gray-400">
              Video Feed Area
            </h2>
            {enlargedView === "feed" ? (
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2"
                onClick={handleMinimize}
                aria-label="Minimize video feed"
              >
                <Minimize className="h-5 w-5" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2"
                onClick={() => handleEnlarge("feed")}
                aria-label="Enlarge video feed"
              >
                <Maximize className="h-5 w-5" />
              </Button>
            )}
            {isDetectionStarted && selectedDroneId && (
              <div className="absolute bottom-2 left-2 text-sm text-gray-600 dark:text-gray-300">
                Live feed from:{" "}
                {drones.find((d) => d.id === selectedDroneId)?.name}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
