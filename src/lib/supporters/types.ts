export type Platform = "github" | "twitch" | "bmc";

/** One supporter card, whatever platform they support on. */
export type Supporter = {
  platform: Platform;
  name: string;
  handle?: string; // shown in the platform chip (e.g. GitHub login)
  avatar?: string;
  url?: string; // their profile
  amount?: { value: number; currency: string }; // total or monthly
  label?: string; // shown instead of an amount, e.g. "Tier 1"
  note?: string;
  rank: number; // rough USD value, only used for sorting
};
