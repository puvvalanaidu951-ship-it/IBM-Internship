"use client"

import { Panel, PanelHeader, Chip } from "../primitives"
import { type ComputedStats, results, fmtInt, fmtNum, fmtPct, fmtPP } from "@/lib/ab-data"
import { Lightbulb, XCircle, ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react"

export function RecommendationSection({ stats }: { stats: ComputedStats }) {
  const worseTreatment = stats.difference < 0
  const decision = stats.significant
    ? worseTreatment
      ? "ship-control"
      : "ship-treatment"
    : "keep-control"

  const headline =
    decision === "ship-treatment"
      ? "Ship the new page"
      : decision === "ship-control"
        ? "Keep the old page — new page hurts conversion"
        : "Keep the old page — no significant difference"

  const rationale =
    decision === "keep-control"
      ? `With p = ${fmtNum(stats.pValue, 4)} (> α = ${results.stats.alpha}) and a 95% confidence interval of [${fmtPP(
          stats.ciLow,
        )}, ${fmtPP(stats.ciHigh)}] that includes zero, there is no statistically significant evidence that the new page changes conversion. The observed change of ${fmtPP(
          stats.difference,
        )} is within the range of random noise.`
      : worseTreatment
        ? `The new page significantly reduced conversion by ${fmtPP(stats.difference)}. Roll back to the control experience.`
        : `The new page significantly improved conversion by ${fmtPP(stats.difference)}. Roll it out to 100% of traffic.`

  const nextSteps =
    decision === "keep-control"
      ? [
          "Do not roll out the new page based on this test — the result is inconclusive.",
          "The test was well-powered (290,584 users) yet detected no effect, so a meaningfully large lift is unlikely.",
          "If the new page is strategically important, redesign the change and run a fresh test rather than extending this one.",
          "Consider testing a bolder variation — small cosmetic changes rarely move conversion.",
        ]
      : worseTreatment
        ? [
            "Revert all traffic to the control (old) page.",
            "Investigate which elements of the new page drove the drop.",
            "Re-test individual changes in isolation before bundling them again.",
          ]
        : [
            "Roll the new page out to 100% of traffic.",
            "Monitor conversion for a regression over the following weeks.",
            "Document the winning change and apply the learning to related pages.",
          ]

  const tone = decision === "ship-treatment" ? "success" : decision === "ship-control" ? "danger" : "warning"
  const Icon = decision === "ship-treatment" ? CheckCircle2 : decision === "ship-control" ? XCircle : AlertTriangle

  return (
    <div className="space-y-5">
      <Panel className="overflow-hidden">
        <div className="relative border-b border-border bg-gradient-to-br from-primary/10 via-transparent to-accent/10 px-6 py-7">
          <div className="flex items-start gap-4">
            <span
              className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ${
                tone === "success"
                  ? "bg-success/15 text-success ring-success/30"
                  : tone === "danger"
                    ? "bg-destructive/15 text-destructive ring-destructive/30"
                    : "bg-warning/15 text-warning ring-warning/30"
              }`}
            >
              <Icon className="size-6" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Lightbulb className="size-4 text-accent" />
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Recommendation
                </span>
              </div>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground text-balance">
                {headline}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
                {rationale}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-px bg-border sm:grid-cols-3">
          {[
            { label: "Observed lift", value: fmtPP(stats.difference), sub: "treatment − control" },
            { label: "p-value", value: fmtNum(stats.pValue, 4), sub: `α = ${results.stats.alpha}` },
            {
              label: "Decision confidence",
              value: stats.significant ? "High" : "Inconclusive",
              sub: stats.significant ? "significant result" : "cannot reject H0",
            },
          ].map((c) => (
            <div key={c.label} className="bg-card px-6 py-5">
              <p className="text-xs text-muted-foreground">{c.label}</p>
              <p className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums">{c.value}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{c.sub}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Recommended next steps" subtitle="Action plan based on the test outcome" />
        <ul className="divide-y divide-border/60 px-5 py-1">
          {nextSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 py-3.5">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary ring-1 ring-primary/25 tabular-nums">
                {i + 1}
              </span>
              <span className="text-sm leading-relaxed text-foreground text-pretty">{step}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <PanelHeader title="Evidence summary" subtitle="The numbers behind the recommendation" icon={ArrowRight} />
        <div className="grid gap-x-8 px-5 py-3 sm:grid-cols-2">
          <div className="space-y-2.5 py-2">
            <SummaryLine label="Control conversion" value={fmtPct(stats.controlRate)} />
            <SummaryLine label="Treatment conversion" value={fmtPct(stats.treatmentRate)} />
            <SummaryLine label="Users analyzed" value={fmtInt(stats.totalUsers)} />
          </div>
          <div className="space-y-2.5 py-2">
            <SummaryLine
              label="95% CI"
              value={`[${fmtPP(stats.ciLow)}, ${fmtPP(stats.ciHigh)}]`}
            />
            <SummaryLine label="Significant?" value={stats.significant ? "Yes" : "No"} />
            <div className="pt-1">
              <Chip tone={tone}>{headline}</Chip>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  )
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-mono text-sm font-medium text-foreground tabular-nums">{value}</span>
    </div>
  )
}
