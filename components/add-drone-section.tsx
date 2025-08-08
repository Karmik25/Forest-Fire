"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddDroneModal } from "@/components/add-drone-modal";
import type { Drone } from "@/app/page";

interface AddDroneSectionProps {
  drones: Drone[];
  onAddDrone: (drone: Drone) => void;
}

export function AddDroneSection({ drones, onAddDrone }: AddDroneSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button onClick={() => setIsModalOpen(true)}>Add Drone</Button>
      </div>

      <AddDroneModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddDrone={(newDrone) => {
          onAddDrone(newDrone);
          setIsModalOpen(false);
        }}
      />

      <Card>
        <CardHeader>
          <CardTitle>Added Drones</CardTitle>
        </CardHeader>
        <CardContent>
          {drones.length === 0 ? (
            <p className="text-muted-foreground">No drones added yet.</p>
          ) : (
            <div className="grid gap-4">
              {drones.map((drone) => (
                <div
                  key={drone.id}
                  className="flex items-center justify-between p-3 border rounded-md"
                >
                  <div>
                    <p className="font-medium">{drone.name}</p>
                    <p className="text-sm text-muted-foreground">
                      ID: {drone.id}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
