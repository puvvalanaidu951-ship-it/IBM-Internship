"use client"

import { useMemo, useState } from "react"
import { Sidebar, type SectionId, NAV } from "./sidebar"
import { Topbar } from "./topbar"
import { DateRangeSelect, SegmentControls, type DateRange, type Preset, type SegmentState } from "./filters"
import { OverviewSection } from "./sections/overview"
import { ExperimentSection } from "./sections/experiment"
import { QualitySection } from "./sections/quality"
import { TimeAnalysisSection } from "./sections/time-analysis"
import { StatisticsSection } from "./sections/statistics"
import { RecommendationSection } from "./sections/recommendation"
import { daily, computeStats, filterByDate, results } from "@/lib/ab-data"
import { RefreshCw } from "lucide-react"

const FULL: DateRange = { start: results.dateRange.start, end: results.dateRange.end }

function daysBefore(end: string, n: number): string {
  const d = new Date(end + "T00:00:00Z")
  d.setUTCDate(d.getUTCDate() - (n - 1))
  return d.toISOString().slice(0, 10)
}

const PRESETS: Preset[] = [
  { id: "full", label: "Full experiment", range: FULL },
  { id: "last14", label: "Last 14 days", range: { start: daysBefore(FULL.end, 14), end: FULL.end } },
  { id: "last7", label: "Last 7 days", range: { start: daysBefore(FULL.end, 7), end: FULL.end } },
  { id: "first7", label: "First 7 days", range: { start: FULL.start, end: daysBefore(FULL.start, -6) } },
]

export function Dashboard() {
  const [active, setActive] = useState<SectionId>("overview")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [rangeId, setRangeId] = useState("full")
  const [range, setRange] = useState<DateRange>(FULL)
  const [segments, setSegments] = useState<SegmentState>({ control: true, treatment: true })

  const filtered = useMemo(() => filterByDate(daily, range.start, range.end), [range])
  const stats = useMemo(() => computeStats(filtered), [filtered])

  const title = NAV.find((n) => n.id === active)?.label ?? "Dashboard"

  function resetRange() {
    setRange(FULL)
    setRangeId("full")
  }

  const showFilters = active === "overview" || active === "experiment" || active === "time"

  return (
    <div className="flex min-h-screen bg-background app-grid-bg">
      <Sidebar
        active={active}
        onSelect={setActive}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} onMenu={() => setMobileOpen(true)} onNavigate={setActive}>
          {showFilters ? (
            <DateRangeSelect
              presets={PRESETS}
              value={range}
              activeId={rangeId}
              onChange={(p) => {
                setRange(p.range)
                setRangeId(p.id)
              }}
            />
          ) : null}
        </Topbar>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6">
          {showFilters ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <SegmentControls value={segments} onChange={setSegments} />
              {rangeId !== "full" ? (
                <button
                  onClick={resetRange}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <RefreshCw className="size-3.5" /> Reset to full range
                </button>
              ) : null}
            </div>
          ) : null}

          {active === "overview" && (
            <OverviewSection stats={stats} daily={filtered} show={segments} onNavigate={setActive} />
          )}
          {active === "experiment" && <ExperimentSection stats={stats} daily={filtered} show={segments} />}
          {active === "quality" && <QualitySection />}
          {active === "time" && <TimeAnalysisSection stats={stats} daily={filtered} show={segments} />}
          {active === "statistical" && <StatisticsSection stats={stats} />}
          {active === "insights" && <RecommendationSection stats={stats} />}
          {active === "settings" && <SettingsSection />}
        </main>
      </div>
    </div>
  )
}

function SettingsSection() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="glass rounded-2xl border border-border p-6">
        <h3 className="text-sm font-semibold text-foreground">Dataset</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          This dashboard is bound to the uploaded experiment file and treats it as the single source of
          truth. All metrics are computed directly from the cleaned dataset — no values are hardcoded.
        </p>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between border-b border-border/60 pb-2">
            <dt className="text-muted-foreground">Source file</dt>
            <dd className="font-mono text-xs text-foreground">{results.source}</dd>
          </div>
          <div className="flex justify-between border-b border-border/60 pb-2">
            <dt className="text-muted-foreground">Raw records</dt>
            <dd className="font-mono text-foreground tabular-nums">
              {results.dataQuality.rawRecords.toLocaleString("en-US")}
            </dd>
          </div>
          <div className="flex justify-between border-b border-border/60 pb-2">
            <dt className="text-muted-foreground">Clean records</dt>
            <dd className="font-mono text-foreground tabular-nums">
              {results.dataQuality.cleanRecords.toLocaleString("en-US")}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Date range</dt>
            <dd className="font-mono text-xs text-foreground">
              {results.dateRange.start} → {results.dateRange.end}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
