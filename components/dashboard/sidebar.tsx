"use client"

import {
  LayoutDashboard,
  FlaskConical,
  Database,
  Clock,
  Sigma,
  Lightbulb,
  Settings,
  FlaskRound,
  X,
} from "lucide-react"
import type React from "react"
import { cn } from "@/lib/utils"

export type SectionId =
  | "overview"
  | "experiment"
  | "quality"
  | "time"
  | "statistical"
  | "insights"
  | "settings"

export const NAV: { id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "experiment", label: "Experiment Analytics", icon: FlaskConical },
  { id: "quality", label: "Data Quality", icon: Database },
  { id: "time", label: "Time Analysis", icon: Clock },
  { id: "statistical", label: "Statistical Testing", icon: Sigma },
  { id: "insights", label: "Business Insights", icon: Lightbulb },
  { id: "settings", label: "Settings", icon: Settings },
]

export function Sidebar({
  active,
  onSelect,
  mobileOpen,
  onCloseMobile,
}: {
  active: SectionId
  onSelect: (id: SectionId) => void
  mobileOpen: boolean
  onCloseMobile: () => void
}) {
  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden
        />
      ) : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar transition-transform lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
              <FlaskRound className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight text-sidebar-foreground">A/B Analytics</p>
              <p className="text-[11px] text-muted-foreground">Hypothesis Tester</p>
            </div>
          </div>
          <button
            className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-sidebar-accent lg:hidden"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Main navigation">
          {NAV.map((item) => {
            const isActive = item.id === active
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item.id)
                  onCloseMobile()
                }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-primary/15 text-sidebar-foreground ring-1 ring-sidebar-primary/30"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-sidebar-primary" : "text-muted-foreground group-hover:text-sidebar-foreground",
                  )}
                />
                <span className="text-pretty">{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <div className="rounded-xl bg-sidebar-accent/60 p-3 ring-1 ring-sidebar-border">
            <p className="text-[11px] font-medium text-sidebar-foreground">Dataset connected</p>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">ab_data.xlsx · 294,478 rows</p>
          </div>
        </div>
      </aside>
    </>
  )
}
