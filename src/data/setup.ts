// Your setup, shown on /setup. Fill in what you want to share and leave the rest as "":
// empty rows and empty sections are hidden, and the page (and its footer link) only exists
// once at least one row has a value. `link` is optional, e.g. a product page.

export type SetupRow = { label: string; value: string; link?: string };
export type SetupSection = { title: string; rows: SetupRow[] };

export const setupSections: SetupSection[] = [
  {
    title: "PC",
    rows: [
      { label: "CPU", value: "Intel Core i9-12900K", link: "https://www.amazon.de/dp/B09FXDLX95" },
      {
        label: "Graphics card",
        value: "ASUS Dual GeForce RTX 4070 OC White, 12 GB",
        link: "https://www.amazon.de/dp/B0C1T4NSFB",
      },
      {
        label: "Motherboard",
        value: "ASUS ROG Strix Z790-A Gaming WiFi D4",
        link: "https://www.amazon.de/dp/B0BH97W2N4",
      },
      {
        label: "RAM",
        value: "Crucial Pro 32 GB (2 × 16 GB) DDR4-3200",
        link: "https://www.amazon.de/dp/B0C29R9LNL",
      },
      { label: "Storage", value: "Corsair MP600 2 TB NVMe SSD", link: "https://www.amazon.de/dp/B09P4MQVF7" },
      {
        label: "Power supply",
        value: "ASUS ROG Strix 850G, 850 W Gold, white",
        link: "https://www.amazon.de/dp/B087TD32FR",
      },
      { label: "Case", value: "NZXT H6 Flow, white", link: "https://www.amazon.de/dp/B0C89G9QDK" },
    ],
  },
  {
    title: "Peripherals",
    rows: [
      { label: "Monitor", value: "" },
      { label: "Mouse", value: "Razer DeathAdder V3 Pro", link: "https://www.amazon.de/dp/B09ZLV2531" },
      { label: "Mousepad", value: "" },
      { label: "Keyboard", value: "Wooting 60HE", link: "https://wooting.io/wooting-60he" },
      { label: "Headset", value: "Logitech G Pro X Wireless", link: "https://www.amazon.de/dp/B07W5JKB8Z" },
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
