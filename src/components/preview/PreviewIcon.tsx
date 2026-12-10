import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardList,
  ClipboardPlus,
  Clock3,
  FilePlus2,
  FileText,
  Handshake,
  LayoutDashboard,
  Map,
  PackageCheck,
  Recycle,
  Settings,
  ShieldCheck,
  Sparkles,
  Truck,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PreviewIconKey } from "@/lib/preview-data";
import { cn } from "@/lib/utils";

const icons: Record<PreviewIconKey, LucideIcon> = {
  layout: LayoutDashboard,
  file: FileText,
  "file-plus": FilePlus2,
  clipboard: ClipboardList,
  "clipboard-plus": ClipboardPlus,
  truck: Truck,
  map: Map,
  bell: Bell,
  user: UserRound,
  shield: ShieldCheck,
  users: UsersRound,
  recycle: Recycle,
  building: Building2,
  analytics: BarChart3,
  settings: Settings,
  package: PackageCheck,
  handshake: Handshake,
  sparkles: Sparkles,
  check: CheckCircle2,
  clock: Clock3,
};

export function PreviewIcon({
  name,
  className,
  strokeWidth = 1.9,
}: {
  name: PreviewIconKey;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = icons[name] ?? LayoutDashboard;
  return <Icon className={cn("size-4", className)} strokeWidth={strokeWidth} aria-hidden="true" />;
}
