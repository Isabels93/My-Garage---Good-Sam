export type VehicleType = "automobile" | "motorized-rv" | "towable-rv";
export type ProtectionKey = "roadside" | "insurance" | "tireWheel";

export interface Vehicle {
  id: string;
  type: VehicleType;
  year: string;
  make: string;
  model: string;
  trim: string;
  nickname: string;
  vin: string;
  image: string;
  protection: ProtectionKey[];
  eligibilityReview?: ProtectionKey[];
  incomplete?: boolean;
}

export type Page =
  | { name: "garage" }
  | { name: "details"; vehicleId: string }
  | { name: "protection"; vehicleId: string };

export interface VehicleDraft {
  type: VehicleType;
  year: string;
  make: string;
  model: string;
  trim: string;
  nickname: string;
  vin: string;
}
