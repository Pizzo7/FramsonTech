import { Code, FileCheck, Handshake, Layers, LayoutTemplate, LifeBuoy, MessageCircle, PenTool, Rocket, Search, ShieldCheck, Smartphone, Wallet, Wrench } from "lucide-react";
import type { ProcessIcon } from "@/config/process";
import type { WhyIcon } from "@/config/why-us";

/** Lucide line icons used by "How we work" and "Why Framson" (24px, stroke 2). */
export const SECTION_ICONS: Record<ProcessIcon | WhyIcon, typeof Search> = {
  search: Search,
  pen: PenTool,
  code: Code,
  rocket: Rocket,
  message: MessageCircle,
  lifebuoy: LifeBuoy,
  layout: LayoutTemplate,
  wrench: Wrench,
  phone: Smartphone,
  wallet: Wallet,
  file: FileCheck,
  layers: Layers,
  shield: ShieldCheck,
  handshake: Handshake,
};
