"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";

// Dynamically import components with client-side rendering only (no SSR)
const DashboardSection = dynamic(
  () =>
    import("@/components/dashboard-section").then(
      (mod) => mod.default || mod.DashboardSection
    ),
  { ssr: false }
);

const AddDroneSection = dynamic(
  () =>
    import("@/components/add-drone-section").then(
      (mod) => mod.default || mod.AddDroneSection
    ),
  { ssr: false }
);

export interface Drone {
  id: string;
  name: string;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "add-drone">(
    "dashboard"
  );
  const [addedDrones, setAddedDrones] = useState<Drone[]>([]);

  const handleAddDrone = (newDrone: Drone) => {
    setAddedDrones((prevDrones) => [...prevDrones, newDrone]);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between px-4 py-3 border-b md:px-6">
        <h1 className="text-2xl font-bold">Forest Fire Detection</h1>
        <nav className="flex gap-4">
          <Button
            variant={activeTab === "dashboard" ? "default" : "ghost"}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </Button>
          <Button
            variant={activeTab === "add-drone" ? "default" : "ghost"}
            onClick={() => setActiveTab("add-drone")}
          >
            Add Drone
          </Button>
        </nav>
      </header>

      <main className="flex-1 p-4 md:p-6">
        <div className="h-full w-full">
          {activeTab === "dashboard" && (
            <DashboardSection drones={addedDrones} />
          )}
          {activeTab === "add-drone" && (
            <AddDroneSection drones={addedDrones} onAddDrone={handleAddDrone} />
          )}
        </div>
      </main>
    </div>
  );
}
