import {
  Users,
  Circle,
  Percent,
  TrendingDown,
  TrendingUp,
  Sigma,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react"
import type React from "react"
import { cn } from "@/lib/utils"
import { Panel } from "./primitives"
import { type ComputedStats, fmtInt, fmtPct, fmtNum } from "@/lib/ab-data"

function Kpi({
  label,
  value,
  hint,
  icon: Icon,
  tone = "neutral",
  accent,
}: {
  label: string
  value: string
  hint?: React.ReactNode
  icon: React.ComponentType<{ className?: string }>
  tone?: "neutral" | "control" | "treatment" | "warning" | "danger" | "success"
  accent?: string
}) {
  const iconTone: Record<string, string> = {
    neutral: "bg-secondary text-foreground ring-border",
    control: "bg-chart-1/15 text-chart-1 ring-chart-1/30",
    treatment: "bg-chart-2/15 text-chart-2 ring-chart-2/30",
    warning: "bg-warning/15 text-warning ring-warning/30",
    danger: "bg-destructive/15 text-destructive ring-destructive/30",
    success: "bg-success/15 text-success ring-success/30",
  }
  return (
    <Panel className="relative overflow-hidden p-5">
      {accent ? (
        <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: accent }} />
      ) : null}
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <span className={cn("grid size-8 place-items-center rounded-lg ring-1", iconTone[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </p>
      {hint ? <div className="mt-1.5 text-xs text-muted-foreground">{hint}</div> : null}
    </Panel>
  )
}

export function KpiCards({ stats }: { stats: ComputedStats }) {
  const negative = stats.difference < 0
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
      <Kpi
        label="Total Users"
        value={fmtInt(stats.totalUsers)}
        icon={Users}
        tone="neutral"
        hint={`${fmtInt(stats.controlUsers)} C · ${fmtInt(stats.treatmentUsers)} T`}
      />
      <Kpi
        label="Control Conversion"
        value={fmtPct(stats.controlRate)}
        icon={Circle}
        tone="control"
        accent="var(--color-chart-1)"
        hint={`${fmtInt(stats.controlConversions)} conversions`}
      />
      <Kpi
        label="Treatment Conversion"
        value={fmtPct(stats.treatmentRate)}
        icon={Circle}
        tone="treatment"
        accent="var(--color-chart-2)"
        hint={`${fmtInt(stats.treatmentConversions)} conversions`}
      />
      <Kpi
        label="Conversion Difference"
        value={`${negative ? "" : "+"}${(stats.differencePct).toFixed(3)} pp`}
        icon={negative ? TrendingDown : TrendingUp}
        tone={negative ? "danger" : "success"}
        hint={
          <span className={negative ? "text-destructive" : "text-success"}>
            {negative ? "Treatment lower than Control" : "Treatment higher than Control"}
          </span>
        }
      />
      <Kpi
        label="P-Value"
        value={fmtNum(stats.pValue, 4)}
        icon={Sigma}
        tone="warning"
        hint={`α = 0.05 · t = ${fmtNum(stats.tStat, 4)}`}
      />
      <Kpi
        label="Statistical Status"
        value={stats.significant ? "Significant" : "Not Sig."}
        icon={stats.significant ? ShieldCheck : ShieldAlert}
        tone={stats.significant ? "success" : "warning"}
        hint={stats.significant ? "Reject H₀" : "Fail to reject H₀"}
      />
    </div>
  )
}
