"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioWaveform,
  Blocks,
  BookOpen,
  Building2,
  Compass,
  GitFork,
  Home,
  Lightbulb,
  Images,
  LayoutDashboard,
  ListChecks,
  PlaySquare,
  Rocket,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/dashboard/ThemeToggle";

const navItems = [
  { href: "/dashboard", label: "Executive Radar", shortLabel: "Radar", icon: Home },
  { href: "/opportunity-dashboard", label: "Opportunity Dashboard", shortLabel: "Deep Dive", icon: LayoutDashboard },
  { href: "/idea-ranking", label: "Idea Ranking", shortLabel: "Ranking", icon: ListChecks },
  { href: "/methodology", label: "Methodology", shortLabel: "Method", icon: BookOpen },
  { href: "/product-launches", label: "Product Launches", shortLabel: "Launches", icon: Rocket },
  { href: "/product-hunt-lab", label: "Product Hunt Lab", shortLabel: "PH Lab", icon: Images },
  { href: "/yc", label: "YC Directory", shortLabel: "YC", icon: Building2 },
  { href: "/hacker-news", label: "HN Signal", shortLabel: "HN", icon: AudioWaveform },
  { href: "/github", label: "GitHub Radar", shortLabel: "GitHub", icon: GitFork },
  { href: "/youtube", label: "YouTube Trends", shortLabel: "YouTube", icon: PlaySquare },
  { href: "/ideas", label: "Idea Lab", shortLabel: "Ideas", icon: Lightbulb },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-bg min-h-screen">
      <div className="shell-bg fixed inset-x-0 top-0 z-20 border-b hairline backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-3">
            <BrandMark />
            <span className="text-sm font-semibold">Startup Signal Radar</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>

      <aside className="sidebar-bg fixed inset-y-0 left-0 hidden w-72 border-r hairline lg:block">
        <div className="flex h-full flex-col">
          <div className="px-6 pb-6 pt-7">
            <Link href="/dashboard" className="flex items-center gap-3">
              <BrandMark />
              <div>
                <p className="text-main text-sm font-semibold tracking-[0.01em]">Startup Signal Radar</p>
                <p className="text-muted mt-1 text-xs">Evidence-backed idea discovery</p>
              </div>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 px-3">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "text-muted flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition hover-panel hover:text-main",
                    isActive && "panel-muted text-main shadow-[inset_3px_0_0_var(--accent)]",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t hairline p-5">
            <div className="panel panel-muted rounded-md p-4">
              <div className="text-accent flex items-center gap-2 text-xs font-medium">
                <Compass className="h-4 w-4" />
                Local cache mode
              </div>
              <p className="text-muted mt-2 text-xs leading-5">
                JSON snapshots are stored in <span className="text-soft font-mono">data/cache</span>.
              </p>
            </div>
            <div className="mt-3">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </aside>

      <main className="min-h-screen pb-24 pt-16 lg:pb-0 lg:pl-72 lg:pt-0">
        <div className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>

      <div className="sidebar-bg fixed inset-x-0 bottom-0 z-20 border-t hairline px-2 py-2 backdrop-blur-xl lg:hidden">
        <nav className="scrollbar-subtle flex gap-1 overflow-x-auto" aria-label="Primary mobile navigation">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "text-muted flex h-12 min-w-[76px] flex-col items-center justify-center gap-1 rounded-md px-2 text-[11px] font-medium leading-none transition hover-panel hover:text-main",
                  isActive && "panel-muted text-accent",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="max-w-full truncate">{item.shortLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function BrandMark() {
  return (
    <div className="border-accent-soft bg-accent-soft text-accent grid h-9 w-9 place-items-center rounded-md border">
      <Blocks className="h-4 w-4" />
    </div>
  );
}
