"use client"

import { Database, CircleCheck, CircleX, Copy, GitCompareArrows, Percent } from "lucide-react"
import { Panel, PanelHeader, StatRow } from "../primitives"
import { CleaningImpactChart } from "../charts"
import { results, fmtInt, fmtPct } from "@/lib/ab-data"
import type React from "react"

function MetricTile({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  tone: string
}) {
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <Icon className="size-4" style={{ color: tone }} />
      </div>
      <p className="mt-2 font-mono text-xl font-semibold text-foreground tabular-nums">{value}</p>
    </div>
  )
}

export function QualitySection() {
  const dq = results.dataQuality
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <MetricTile label="Raw records" value={fmtInt(dq.rawRecords)} icon={Database} tone="var(--color-chart-4)" />
        <MetricTile label="Clean records" value={fmtInt(dq.cleanRecords)} icon={CircleCheck} tone="var(--color-chart-1)" />
        <MetricTile label="Records removed" value={fmtInt(dq.recordsRemoved)} icon={CircleX} tone="var(--color-destructive)" />
        <MetricTile label="Duplicate users" value={fmtInt(dq.duplicateUsers)} icon={Copy} tone="var(--color-warning)" />
        <MetricTile label="Group/page mismatch" value={fmtInt(dq.mismatches)} icon={GitCompareArrows} tone="var(--color-warning)" />
        <MetricTile label="Retention" value={fmtPct(dq.retention, 2)} icon={Percent} tone="var(--color-success)" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeader title="Data cleaning impact" subtitle="Records before and after cleaning" icon={Database} />
          <div className="p-5">
            <CleaningImpactChart raw={dq.rawRecords} clean={dq.cleanRecords} removed={dq.recordsRemoved} />
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Cleaning rules" subtitle="Applied to raw dataset" />
          <div className="px-5 py-2">
            <StatRow label="Raw records" value={fmtInt(dq.rawRecords)} />
            <StatRow label="Group/page mismatches removed" value={`− ${fmtInt(dq.mismatches)}`} />
            <StatRow label="Duplicate users removed" value={`− ${fmtInt(dq.duplicateUsers)}`} />
            <StatRow label="Clean records" value={fmtInt(dq.cleanRecords)} />
            <StatRow label="Retention rate" value={fmtPct(dq.retention, 4)} />
          </div>
        </Panel>
      </div>

      <Panel>
        <PanelHeader title="Cleaning methodology" subtitle="How records were validated" />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-secondary/40 p-4">
            <p className="text-sm font-medium text-foreground">Group / landing-page alignment</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              A record is valid only when the assigned group matches the shown page:{" "}
              <span className="font-mono text-foreground">control → old_page</span> and{" "}
              <span className="font-mono text-foreground">treatment → new_page</span>. Rows where a user in the
              control group saw the new page (or vice versa) were removed as{" "}
              {fmtInt(dq.mismatches)} mismatches.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/40 p-4">
            <p className="text-sm font-medium text-foreground">Duplicate users</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Each user should appear once. After alignment, {fmtInt(dq.duplicateUsers)} user still appeared more
              than once and only the first occurrence was kept, giving {fmtInt(dq.cleanRecords)} unique valid users.
            </p>
          </div>
        </div>
      </Panel>
    </div>
  )
}
