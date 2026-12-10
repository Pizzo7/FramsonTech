import { Code2, Monitor, Network, Smartphone, Wrench } from "lucide-react";
import type { ServiceIcon } from "@/config/services";

/** The Lucide icon for each name used in config/services.ts. */
export const SERVICE_ICONS: Record<ServiceIcon, typeof Monitor> = {
  monitor: Monitor,
  "code-2": Code2,
  smartphone: Smartphone,
  network: Network,
  wrench: Wrench,
};
