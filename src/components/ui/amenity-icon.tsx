import {
  Bath, BookOpen, Bus, Car, Cctv, CookingPot, DoorClosed, Droplets, Fan, ShowerHead, Snowflake, Sparkles, WashingMachine, Wifi, Zap,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  wifi: Wifi, snowflake: Snowflake, fan: Fan, bath: Bath, "shower-head": ShowerHead, "cooking-pot": CookingPot,
  "washing-machine": WashingMachine, "book-open": BookOpen, car: Car, cctv: Cctv, droplets: Droplets, zap: Zap,
  "door-closed": DoorClosed, bus: Bus,
};

export const AMENITY_ICON_KEYS = Object.keys(ICONS);

export function AmenityIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.75} />;
}
