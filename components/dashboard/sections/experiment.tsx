"use client"

import { Panel, PanelHeader, Chip } from "../primitives"
import { ConversionRateChart, ConversionCountsChart, DailyTrendChart } from "../charts"
import type { SegmentState } from "../filters"
import { type ComputedStats, type DailyPoint, fmtInt, fmtPct } from "@/lib/ab-data"
import { cn } from "@/lib/utils"

export function ExperimentSection({
  stats,
  daily,
  show,
}: {
  stats: ComputedStats
  daily: DailyPoint[]
  show: SegmentState
}) {
  const rows = [
    {
      key: "control" as const,
      label: "Control",
      page: "old_page",
      users: stats.controlUsers,
      conv: stats.controlConversions,
      rate: stats.controlRate,
      color: "var(--color-chart-1)",
      on: show.control,
    },
    {
      key: "treatment" as const,
      label: "Treatment",
      page: "new_page",
      users: stats.treatmentUsers,
      conv: stats.treatmentConversions,
      rate: stats.treatmentRate,
      color: "var(--color-chart-2)",
      on: show.treatment,
    },
  ]

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Conversion rate by group" subtitle="Control vs Treatment" />
          <div className="p-4">
            <ConversionRateChart controlRate={stats.controlRate} treatmentRate={stats.treatmentRate} show={show} />
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Users vs conversions" subtitle="Absolute counts per group" />
          <div className="p-4">
            <ConversionCountsChart
              controlUsers={stats.controlUsers}
              treatmentUsers={stats.treatmentUsers}
              controlConversions={stats.controlConversions}
              treatmentConversions={stats.treatmentConversions}
              show={show}
            />
          </div>
        </Panel>
      </div>

      <Panel>
        <PanelHeader title="Group breakdown" subtitle="Assignment and conversion by experiment arm" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Group</th>
                <th className="px-5 py-3 font-medium">Landing page</th>
                <th className="px-5 py-3 text-right font-medium">Users</th>
                <th className="px-5 py-3 text-right font-medium">Conversions</th>
                <th className="px-5 py-3 text-right font-medium">Conversion rate</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.key}
                  className={cn("border-b border-border/60 last:border-0", !r.on && "opacity-45")}
                >
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <span className="size-2.5 rounded-full" style={{ background: r.color }} />
                      {r.label}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{r.page}</td>
                  <td className="px-5 py-3 text-right font-mono text-foreground tabular-nums">{fmtInt(r.users)}</td>
                  <td className="px-5 py-3 text-right font-mono text-foreground tabular-nums">{fmtInt(r.conv)}</td>
                  <td className="px-5 py-3 text-right font-mono font-semibold text-foreground tabular-nums">
                    {fmtPct(r.rate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel>
        <PanelHeader
          title="Daily conversion trend"
          subtitle="Per-day rate across the selected date range"
          action={
            <Chip tone={stats.difference < 0 ? "danger" : "success"}>
              Δ {stats.difference >= 0 ? "+" : ""}
              {stats.differencePct.toFixed(3)} pp
            </Chip>
          }
        />
        <div className="p-4">
          <DailyTrendChart data={daily} show={show} height={320} />
        </div>
      </Panel>
    </div>
  )
}
