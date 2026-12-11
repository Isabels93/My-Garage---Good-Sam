import type { Vehicle } from "./types";

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: "honda-crv",
    type: "automobile",
    year: "2024",
    make: "Honda",
    model: "CR-V Hybrid",
    trim: "Sport Touring",
    nickname: "City Cruiser",
    vin: "7FARS6H98RE012847",
    image: "/assets/80372b655f5430fc.png",
    protection: ["roadside"],
  },
  {
    id: "subaru-forester",
    type: "automobile",
    year: "2023",
    make: "Subaru",
    model: "Forester",
    trim: "Wilderness",
    nickname: "Trail Scout",
    vin: "JF2SKAMC8PH421906",
    image: "/assets/09eb702b55b39695.png",
    protection: [],
    eligibilityReview: ["tireWheel"],
  },
  {
    id: "jayco-jay-flight",
    type: "towable-rv",
    year: "2022",
    make: "Jayco",
    model: "Jay Flight",
    trim: "Travel Trailer",
    nickname: "Home Base",
    vin: "1UJBJ0BN7N14•••••",
    image: "/assets/a8b8554e3a555a7c.png",
    protection: ["roadside", "insurance"],
  },
  {
    id: "winnebago-view",
    type: "motorized-rv",
    year: "2024",
    make: "Winnebago",
    model: "View",
    trim: "Class C Motorhome",
    nickname: "Open Road",
    vin: "W1X8E33Y4RN31••••",
    image: "/assets/83ae4a4398c6f016.png",
    protection: ["roadside", "insurance", "tireWheel"],
  },
];

export const VEHICLE_IMAGES = {
  automobile: "/assets/80372b655f5430fc.png",
  "motorized-rv": "/assets/83ae4a4398c6f016.png",
  "towable-rv": "/assets/a8b8554e3a555a7c.png",
} as const;
