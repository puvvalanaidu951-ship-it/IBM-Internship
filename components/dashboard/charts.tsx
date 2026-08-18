"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { DailyPoint } from "@/lib/ab-data"
import { fmtInt, fmtPct } from "@/lib/ab-data"

const CONTROL = "var(--color-chart-1)"
const TREATMENT = "var(--color-chart-2)"
const AXIS = "var(--color-muted-foreground)"
const GRID = "var(--color-border)"

function TooltipBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="glass rounded-lg border border-border px-3 py-2 text-xs shadow-lg">
      {children}
    </div>
  )
}

const shortDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })

/* ---- 1. Control vs Treatment conversion rate ---- */
export function ConversionRateChart({
  controlRate,
  treatmentRate,
  show,
}: {
  controlRate: number
  treatmentRate: number
  show: { control: boolean; treatment: boolean }
}) {
  const data = [
    { name: "Control", label: "Old page", rate: controlRate, fill: CONTROL, on: show.control },
    { name: "Treatment", label: "New page", rate: treatmentRate, fill: TREATMENT, on: show.treatment },
  ].filter((d) => d.on)

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 3" />
        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: AXIS, fontSize: 12 }} />
        <YAxis
          tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 12 }}
          domain={[0, "auto"]}
        />
        <Tooltip
          cursor={{ fill: "var(--color-muted)", opacity: 0.3 }}
          content={({ active, payload }) =>
            active && payload?.length ? (
              <TooltipBox>
                <p className="font-medium text-foreground">
                  {payload[0].payload.name} · {payload[0].payload.label}
                </p>
                <p className="mt-1 font-mono tabular-nums text-muted-foreground">
                  Conversion: {fmtPct(payload[0].value as number)}
                </p>
              </TooltipBox>
            ) : null
          }
        />
        <Bar dataKey="rate" radius={[8, 8, 0, 0]} maxBarSize={110}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

/* ---- 2. Users vs conversions counts ---- */
export function ConversionCountsChart({
  controlUsers,
  treatmentUsers,
  controlConversions,
  treatmentConversions,
  show,
}: {
  controlUsers: number
  treatmentUsers: number
  controlConversions: number
  treatmentConversions: number
  show: { control: boolean; treatment: boolean }
}) {
  const data = [
    { name: "Control", users: controlUsers, conversions: controlConversions, on: show.control },
    { name: "Treatment", users: treatmentUsers, conversions: treatmentConversions, on: show.treatment },
  ].filter((d) => d.on)

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 3" />
        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: AXIS, fontSize: 12 }} />
        <YAxis
          tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: "var(--color-muted)", opacity: 0.3 }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <TooltipBox>
                <p className="font-medium text-foreground">{label}</p>
                {payload.map((p) => (
                  <p key={p.dataKey} className="mt-1 font-mono tabular-nums text-muted-foreground">
                    {p.dataKey === "users" ? "Users" : "Conversions"}: {fmtInt(p.value as number)}
                  </p>
                ))}
              </TooltipBox>
            ) : null
          }
        />
        <Bar dataKey="users" radius={[6, 6, 0, 0]} maxBarSize={70} fill="var(--color-chart-4)" opacity={0.55} />
        <Bar dataKey="conversions" radius={[6, 6, 0, 0]} maxBarSize={70} fill={CONTROL} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/* ---- 3. Daily conversion trend ---- */
export function DailyTrendChart({
  data,
  show,
  height = 300,
}: {
  data: DailyPoint[]
  show: { control: boolean; treatment: boolean }
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          tickFormatter={shortDate}
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 11 }}
          minTickGap={24}
        />
        <YAxis
          tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 11 }}
          domain={["auto", "auto"]}
          width={44}
        />
        <Tooltip
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <TooltipBox>
                <p className="font-medium text-foreground">{shortDate(label as string)}</p>
                {payload.map((p) => (
                  <p key={p.dataKey} className="mt-1 flex items-center gap-2 font-mono tabular-nums text-muted-foreground">
                    <span className="inline-block size-2 rounded-full" style={{ background: p.stroke }} />
                    {p.dataKey === "controlRate" ? "Control" : "Treatment"}: {fmtPct(p.value as number)}
                  </p>
                ))}
              </TooltipBox>
            ) : null
          }
        />
        {show.control ? (
          <Line
            type="monotone"
            dataKey="controlRate"
            stroke={CONTROL}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ) : null}
        {show.treatment ? (
          <Line
            type="monotone"
            dataKey="treatmentRate"
            stroke={TREATMENT}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ) : null}
      </LineChart>
    </ResponsiveContainer>
  )
}

/* ---- 6. Data cleaning impact ---- */
export function CleaningImpactChart({
  raw,
  clean,
  removed,
}: {
  raw: number
  clean: number
  removed: number
}) {
  const data = [
    { name: "Raw records", value: raw, fill: "var(--color-chart-4)" },
    { name: "Clean records", value: clean, fill: CONTROL },
    { name: "Removed", value: removed, fill: "var(--color-destructive)" },
  ]
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={GRID} strokeDasharray="3 3" />
        <XAxis
          type="number"
          tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 11 }}
        />
        <YAxis
          type="category"
          dataKey="name"
          tickLine={false}
          axisLine={false}
          width={104}
          tick={{ fill: AXIS, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: "var(--color-muted)", opacity: 0.3 }}
          content={({ active, payload }) =>
            active && payload?.length ? (
              <TooltipBox>
                <p className="font-medium text-foreground">{payload[0].payload.name}</p>
                <p className="mt-1 font-mono tabular-nums text-muted-foreground">
                  {fmtInt(payload[0].value as number)} records
                </p>
              </TooltipBox>
            ) : null
          }
        />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={34}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

/* ---- 4. 95% Confidence interval visual ---- */
export function ConfidenceIntervalChart({
  low,
  high,
  point,
}: {
  low: number
  high: number
  point: number
}) {
  // Symmetric domain around zero covering the interval
  const bound = Math.max(Math.abs(low), Math.abs(high), Math.abs(point)) * 1.25 || 0.005
  const scale = (v: number) => ((v + bound) / (2 * bound)) * 100
  const containsZero = low <= 0 && high >= 0

  const ticks = [-bound, -bound / 2, 0, bound / 2, bound]

  return (
    <div className="px-1 pt-2">
      <div className="relative h-24">
        {/* baseline */}
        <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-border" />
        {/* zero line */}
        <div
          className="absolute top-2 bottom-8 w-px bg-warning/70"
          style={{ left: `${scale(0)}%` }}
        >
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning ring-1 ring-warning/30">
            No effect (0)
          </span>
        </div>
        {/* CI band */}
        <div
          className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-primary/25 ring-1 ring-primary/40"
          style={{ left: `${scale(low)}%`, width: `${scale(high) - scale(low)}%` }}
        />
        {/* whisker ends */}
        {[low, high].map((v, i) => (
          <div
            key={i}
            className="absolute top-1/2 h-6 w-px -translate-y-1/2 bg-primary"
            style={{ left: `${scale(v)}%` }}
          />
        ))}
        {/* point estimate */}
        <div
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-background"
          style={{ left: `${scale(point)}%` }}
        />
        {/* ticks */}
        {ticks.map((t) => (
          <div
            key={t}
            className="absolute bottom-0 -translate-x-1/2 font-mono text-[10px] text-muted-foreground tabular-nums"
            style={{ left: `${scale(t)}%` }}
          >
            {(t * 100).toFixed(2)}
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        The 95% interval{" "}
        <span className={containsZero ? "font-medium text-warning" : "font-medium text-success"}>
          {containsZero ? "crosses zero" : "excludes zero"}
        </span>{" "}
        — {containsZero ? "no significant effect detected." : "a significant effect."}
      </p>
    </div>
  )
}
