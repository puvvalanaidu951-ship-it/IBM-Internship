"use client"

import { ArrowRight, Database, Info } from "lucide-react"
import { KpiCards } from "../kpi-cards"
import { Panel, PanelHeader, Chip } from "../primitives"
import { ConversionRateChart, DailyTrendChart, ConfidenceIntervalChart } from "../charts"
import type { SegmentState } from "../filters"
import { results, type ComputedStats, type DailyPoint, fmtInt, fmtPct } from "@/lib/ab-data"
import type { SectionId } from "../sidebar"

export function OverviewSection({
  stats,
  daily,
  show,
  onNavigate,
}: {
  stats: ComputedStats
  daily: DailyPoint[]
  show: SegmentState
  onNavigate: (id: SectionId) => void
}) {
  const dq = results.dataQuality
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Chip tone="primary">
          <Info className="size-3" /> Experiment: Old vs New landing page
        </Chip>
        <Chip tone={stats.significant ? "success" : "warning"}>
          {stats.significant ? "Statistically significant" : "Not statistically significant (p > 0.05)"}
        </Chip>
        <Chip tone="neutral">
          <Database className="size-3" /> {fmtInt(stats.totalUsers)} users in range
        </Chip>
      </div>

      <KpiCards stats={stats} />

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeader
            title="Daily conversion trend"
            subtitle="Control vs Treatment conversion rate per day"
          />
          <div className="p-4">
            <DailyTrendChart data={daily} show={show} />
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Conversion rate" subtitle="Control vs Treatment" />
          <div className="p-4">
            <ConversionRateChart controlRate={stats.controlRate} treatmentRate={stats.treatmentRate} show={show} />
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeader
            title="95% Confidence interval for the difference"
            subtitle="Treatment − Control conversion rate"
          />
          <div className="p-5">
            <ConfidenceIntervalChart low={stats.ciLow} high={stats.ciHigh} point={stats.difference} />
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Data quality" subtitle="Cleaning summary" />
          <div className="space-y-3 p-5">
            <div className="flex items-end justify-between">
              <span className="text-xs text-muted-foreground">Retention</span>
              <span className="font-mono text-2xl font-semibold text-success tabular-nums">
                {fmtPct(dq.retention, 2)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-success" style={{ width: `${dq.retention * 100}%` }} />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {fmtInt(dq.cleanRecords)} of {fmtInt(dq.rawRecords)} raw records retained after removing{" "}
              {fmtInt(dq.mismatches)} group/page mismatches and {fmtInt(dq.duplicateUsers)} duplicate user.
            </p>
            <button
              onClick={() => onNavigate("quality")}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              View data quality <ArrowRight className="size-3.5" />
            </button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
