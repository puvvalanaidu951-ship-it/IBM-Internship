"use client"

import { Panel, PanelHeader, Chip } from "../primitives"
import { DailyTrendChart } from "../charts"
import type { SegmentState } from "../filters"
import { type ComputedStats, type DailyPoint, fmtInt, fmtPct } from "@/lib/ab-data"
import { cn } from "@/lib/utils"

const longDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })

export function TimeAnalysisSection({
  stats,
  daily,
  show,
}: {
  stats: ComputedStats
  daily: DailyPoint[]
  show: SegmentState
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Chip tone="neutral">{daily.length} days observed</Chip>
        <Chip tone="primary">Avg control {fmtPct(stats.controlRate)}</Chip>
        <Chip tone="accent">Avg treatment {fmtPct(stats.treatmentRate)}</Chip>
      </div>

      <Panel>
        <PanelHeader title="Daily conversion trend" subtitle="Conversion rate per day for each group" />
        <div className="p-4">
          <DailyTrendChart data={daily} show={show} height={340} />
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Daily breakdown" subtitle="Per-day users, conversions and rate difference" />
        <div className="max-h-[460px] overflow-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="sticky top-0 z-10 glass">
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 text-right font-medium">Control users</th>
                <th className="px-5 py-3 text-right font-medium">Control rate</th>
                <th className="px-5 py-3 text-right font-medium">Treatment users</th>
                <th className="px-5 py-3 text-right font-medium">Treatment rate</th>
                <th className="px-5 py-3 text-right font-medium">Δ (pp)</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((d: DailyPoint) => {
                const diff = (d.treatmentRate - d.controlRate) * 100
                return (
                  <tr key={d.date} className="border-b border-border/60 last:border-0 hover:bg-secondary/40">
                    <td className="px-5 py-2.5 font-medium text-foreground">{longDate(d.date)}</td>
                    <td className="px-5 py-2.5 text-right font-mono text-muted-foreground tabular-nums">{fmtInt(d.controlUsers)}</td>
                    <td className="px-5 py-2.5 text-right font-mono text-foreground tabular-nums">{fmtPct(d.controlRate)}</td>
                    <td className="px-5 py-2.5 text-right font-mono text-muted-foreground tabular-nums">{fmtInt(d.treatmentUsers)}</td>
                    <td className="px-5 py-2.5 text-right font-mono text-foreground tabular-nums">{fmtPct(d.treatmentRate)}</td>
                    <td
                      className={cn(
                        "px-5 py-2.5 text-right font-mono font-medium tabular-nums",
                        diff < 0 ? "text-destructive" : "text-success",
                      )}
                    >
                      {diff >= 0 ? "+" : ""}
                      {diff.toFixed(3)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
