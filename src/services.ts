import type { ProtectionKey, VehicleDraft } from "./types";

export async function lookupVehicle(vin: string): Promise<Partial<VehicleDraft>> {
  await new Promise((resolve) => window.setTimeout(resolve, 900));
  if (vin.toUpperCase().startsWith("FAIL")) throw new Error("lookup");
  return {
    year: "2024",
    make: "Honda",
    model: "CR-V Hybrid",
    trim: "Sport Touring",
    vin: vin.toUpperCase(),
  };
}

export async function enrollProtection(_product: ProtectionKey): Promise<void> {
  await new Promise((resolve) => window.setTimeout(resolve, 850));
}
