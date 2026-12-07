// Your setup, shown on /setup. Fill in what you want to share and leave the rest as "":
// empty rows and empty sections are hidden, and the page (and its footer link) only exists
// once at least one row has a value. `link` is optional, e.g. a product page.

export type SetupRow = { label: string; value: string; link?: string };
export type SetupSection = { title: string; rows: SetupRow[] };

export const setupSections: SetupSection[] = [
  {
    title: "PC",
    rows: [
      { label: "CPU", value: "" },
      { label: "Graphics card", value: "" },
      { label: "RAM", value: "" },
      { label: "Storage", value: "" },
    ],
  },
  {
    title: "Peripherals",
    rows: [
      { label: "Monitor", value: "" },
      { label: "Mouse", value: "" },
      { label: "Mousepad", value: "" },
      { label: "Keyboard", value: "" },
      { label: "Headset", value: "" },
      { label: "Microphone", value: "" },
    ],
  },
  {
    title: "Streaming",
    rows: [
      { label: "Camera", value: "" },
      { label: "Software", value: "" },
    ],
  },
];

// Valorant settings. eDPI (DPI × sensitivity) is worked out for you.
export const valorantSettings = {
  dpi: 0, // e.g. 800
  sensitivity: 0, // in-game, e.g. 0.35
  resolution: "", // e.g. "1920 × 1080, stretched 4:3"
  crosshair: "", // the code from Settings > Crosshair > Export
};
