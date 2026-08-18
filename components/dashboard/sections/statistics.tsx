"use client"

import { Panel, PanelHeader, Chip, StatRow } from "../primitives"
import { ConfidenceIntervalChart } from "../charts"
import { type ComputedStats, results, fmtNum, fmtPct, fmtPP } from "@/lib/ab-data"
import { Sigma, CheckCircle2 } from "lucide-react"

export function StatisticsSection({ stats }: { stats: ComputedStats }) {
  const alpha = results.stats.alpha
  const df = results.stats.welch.df
  const containsZero = stats.ciLow <= 0 && stats.ciHigh >= 0

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Verdict */}
        <Panel className="lg:col-span-1">
          <PanelHeader title="Significance verdict" icon={Sigma} />
          <div className="flex flex-col items-center gap-3 px-5 py-8 text-center">
            <span
              className={`grid size-14 place-items-center rounded-2xl ring-1 ${
                stats.significant
                  ? "bg-success/15 text-success ring-success/30"
                  : "bg-warning/15 text-warning ring-warning/30"
              }`}
            >
              <CheckCircle2 className="size-7" />
            </span>
            <div>
              <p className="text-lg font-semibold text-foreground">
                {stats.significant ? "Statistically significant" : "Not significant"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                {stats.significant
                  ? `The difference is unlikely to be due to chance at α = ${alpha}.`
                  : `We fail to reject the null hypothesis at α = ${alpha}. The observed difference is consistent with random noise.`}
              </p>
            </div>
            <Chip tone={stats.significant ? "success" : "warning"}>
              p = {fmtNum(stats.pValue, 4)}
            </Chip>
          </div>
        </Panel>

        {/* Test details */}
        <Panel className="lg:col-span-2">
          <PanelHeader
            title="Hypothesis test details"
            subtitle="Two-sided test of H0: treatment rate = control rate"
          />
          <div className="grid gap-x-8 px-5 py-2 sm:grid-cols-2">
            <div>
              <p className="pt-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Welch&apos;s t-test
              </p>
              <StatRow label="t-statistic" value={fmtNum(stats.tStat, 4)} />
              <StatRow label="Degrees of freedom" value={fmtNum(df, 1)} />
              <StatRow label="p-value" value={fmtNum(stats.pValue, 4)} />
            </div>
            <div>
              <p className="pt-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Two-proportion z-test
              </p>
              <StatRow label="z-statistic" value={fmtNum(stats.zStat, 4)} />
              <StatRow label="Pooled rate" value={fmtPct(stats.pooledRate, 3)} />
              <StatRow label="Significance α" value={fmtNum(alpha, 2)} />
            </div>
          </div>
        </Panel>
      </div>

      {/* Confidence interval */}
      <Panel>
        <PanelHeader
          title="95% confidence interval for the difference"
          subtitle="Treatment rate minus control rate (percentage points)"
          action={
            <Chip tone={containsZero ? "warning" : "primary"}>
              {containsZero ? "Interval contains 0" : "Interval excludes 0"}
            </Chip>
          }
        />
        <div className="px-5 py-6">
          <ConfidenceIntervalChart low={stats.ciLow} high={stats.ciHigh} point={stats.difference} />
          <div className="mt-6 grid gap-x-8 sm:grid-cols-2">
            <div>
              <StatRow label="Observed difference" value={fmtPP(stats.difference)} />
              <StatRow label="Difference (rate)" value={fmtPct(stats.difference, 4)} />
            </div>
            <div>
              <StatRow label="CI lower bound" value={fmtPP(stats.ciLow)} />
              <StatRow label="CI upper bound" value={fmtPP(stats.ciHigh)} />
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground text-pretty">
            Because the 95% confidence interval {containsZero ? "includes" : "excludes"} zero, the
            data {containsZero ? "does not provide" : "provides"} evidence of a true difference in
            conversion between the two landing pages.
          </p>
        </div>
      </Panel>
    </div>
  )
}
