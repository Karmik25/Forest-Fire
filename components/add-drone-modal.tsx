"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Drone } from "@/app/page";

interface AddDroneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDrone: (drone: Drone) => void;
}

export function AddDroneModal({
  isOpen,
  onClose,
  onAddDrone,
}: AddDroneModalProps) {
  const [droneId, setDroneId] = useState("");
  const [droneName, setDroneName] = useState("");

  const handleSubmit = () => {
    if (droneId.trim() && droneName.trim()) {
      onAddDrone({ id: droneId.trim(), name: droneName.trim() });
      setDroneId("");
      setDroneName("");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Drone</DialogTitle>
          <DialogDescription>
            Enter the details for the new drone.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="drone-id" className="text-right">
              Drone ID
            </Label>
            <Input
              id="drone-id"
              value={droneId}
              onChange={(e) => setDroneId(e.target.value)}
              className="col-span-3"
              placeholder="e.g., DRONE-001"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="drone-name" className="text-right">
              Drone Name
            </Label>
            <Input
              id="drone-name"
              value={droneName}
              onChange={(e) => setDroneName(e.target.value)}
              className="col-span-3"
              placeholder="e.g., Eagle Eye 1"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>
            Add Drone
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
