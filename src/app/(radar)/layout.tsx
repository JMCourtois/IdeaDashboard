import type { ReactNode } from "react";
import { AppShell } from "@/components/dashboard/AppShell";

export const dynamic = "force-dynamic";

export default function RadarLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
