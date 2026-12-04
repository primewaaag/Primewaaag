import { Coffee } from "lucide-react";
import { BrandIcon } from "@/components/brand-icons";

export function PlatformIcon({ id, className = "size-3.5" }: { id: "github" | "twitch" | "bmc" | "youtube"; className?: string }) {
  if (id === "bmc") return <Coffee className={className} />;
  return <BrandIcon name={id === "github" ? "GitHub" : id === "twitch" ? "Twitch" : "YouTube"} className={className} />;
}
