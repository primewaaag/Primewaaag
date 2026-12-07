import { setupSections, valorantSettings } from "@/data/setup";

/** The sections with their empty rows taken out, and empty sections dropped. */
export const filledSections = setupSections
  .map((s) => ({ ...s, rows: s.rows.filter((r) => r.value.trim()) }))
  .filter((s) => s.rows.length);

const v = valorantSettings;
export const hasValorantSettings = Boolean(v.dpi || v.sensitivity || v.resolution.trim() || v.crosshair.trim());

/** /setup exists only once something is filled in. */
export const hasSetup = filledSections.length > 0 || hasValorantSettings;
