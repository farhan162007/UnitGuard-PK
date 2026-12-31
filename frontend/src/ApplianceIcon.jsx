import {
  AirVent,
  Fan,
  Lightbulb,
  LampCeiling,
  Refrigerator,
  Tv,
  WashingMachine,
  Heater,
  Wind,
  Microwave,
  Blender,
  Coffee,
  CookingPot,
  Laptop,
  Monitor,
  Printer,
  ScanLine,
  BatteryCharging,
  Droplets,
  Snowflake,
  GlassWater,
  Plug,
} from "lucide-react";

const categories = {
  AC: AirVent,
  Fan,
  Light: Lightbulb,
  "Refrigerator/Freezer": Refrigerator,
  TV: Tv,
  "Washing Machine": WashingMachine,
  Heating: Heater,
  "Water Heater": "geyser",
  "Air Purifier": Wind,
  "Water Dispenser": GlassWater,
  "Water Pump": "pump",
  Cleaning: "vacuum",
  Iron: "iron",
};
const subtypes = [
  [/exhaust/i, "vent"],
  [/tube|panel/i, LampCeiling],
  [/freezer/i, Snowflake],
  [/microwave/i, Microwave],
  [/blender|processor|grinder/i, Blender],
  [/juicer/i, Droplets],
  [/coffee/i, Coffee],
  [/kettle/i, "kettle"],
  [/dishwasher/i, "dishwasher"],
  [/toaster/i, "toaster"],
  [/induction/i, CookingPot],
  [/oven/i, "oven"],
  [/dryer/i, "dryer"],
  [/hair iron|curler/i, "curler"],
  [/scanner/i, ScanLine],
  [/printer/i, Printer],
  [/laptop/i, Laptop],
  [/desktop/i, Monitor],
  [/\bups\b/i, BatteryCharging],
];
const paths = {
  iron: "M3 18q1-9 12-9h5l1 9H3Zm1-3h16M9 5h8q3 0 3 4M8 12h1m3 0h1",
  geyser: "M7 3h10q2 0 2 2v12H5V5q0-2 2-2ZM9 17v4m6-4v4M5 13h14M14 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  pump: "M2 20h20M4 20v-3m15 3v-3M3 8h11v9H3ZM6 11v3m3-3v3m8-6V4h4v4m-7 0h4a5 5 0 0 1 0 10h-4M18 13h4",
  vacuum: "M3 21v-3h14v3H3Zm7-3L16 4h5M9 15l4-9 5 2-4 9Z",
  vent: "M2 2h20v20H2ZM12 12Q3 12 6 7t6 5q0-9 5-6t-5 6q9 0 6 5t-6-5q0 9-5 6t5-6Z",
  kettle: "M7 8h10l2 12H5l1-6-4-6 5 3Zm10 1q8-2 2 8M8 5h8M12 5V3",
  dishwasher: "M3 3h18v18H3ZM3 8h18M6 5.5h2M6 12a6 6 0 0 0 12 0M9 12v3m3-4v5m3-4v3",
  toaster: "M3 19V9h16v10Zm3-10V7q-3-5 5-4t5 4v2m3 5h3M7 14h2",
  oven: "M3 3h18v18H3ZM3 8h18M6 11h12v7H6ZM7 5h1m3 0h1",
  dryer: "M3 5l13-2a6 6 0 0 1 0 12L3 13ZM12 15l1 6h4l-1-6M6 5v8",
  curler: "M5 3l5 15q2 6 4 0l5-15M8 3l4 12 4-12M12 21v2",
};
export default function ApplianceIcon({ item }) {
  const Icon =
    subtypes.find(([pattern]) => pattern.test(item.appliance_name))?.[1] ??
    categories[item.category] ??
    Plug;
  if (typeof Icon !== "string") return <Icon aria-hidden="true" />;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[Icon]} />
    </svg>
  );
}
