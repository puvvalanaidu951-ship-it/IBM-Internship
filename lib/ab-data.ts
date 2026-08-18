import raw from "./ab-results.json"

export type DailyPoint = {
  date: string
  controlUsers: number
  treatmentUsers: number
  controlConv: number
  treatmentConv: number
  controlRate: number
  treatmentRate: number
}

export type ABResults = typeof raw & { daily: DailyPoint[] }

export const results = raw as ABResults
export const daily = results.daily as DailyPoint[]

/** Standard normal CDF (Abramowitz & Stegun 7.1.26). */
function normCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989422804014327 * Math.exp(-(z * z) / 2)
  let p =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  if (z > 0) p = 1 - p
  return p
}

function twoSidedP(z: number) {
  return 2 * (1 - normCdf(Math.abs(z)))
}

export type GroupKey = "control" | "treatment"

export type ComputedStats = {
  controlUsers: number
  treatmentUsers: number
  totalUsers: number
  controlConversions: number
  treatmentConversions: number
  controlRate: number
  treatmentRate: number
  difference: number
  differencePct: number
  tStat: number
  pValue: number
  zStat: number
  ciLow: number
  ciHigh: number
  significant: boolean
  pooledRate: number
}

/**
 * Recompute the full statistical result over a subset of daily points.
 * Uses the exact per-day conversion counts from the real dataset — no
 * approximation of underlying rows.
 */
export function computeStats(points: DailyPoint[]): ComputedStats {
  const controlUsers = points.reduce((s, d) => s + d.controlUsers, 0)
  const treatmentUsers = points.reduce((s, d) => s + d.treatmentUsers, 0)
  const controlConversions = points.reduce((s, d) => s + d.controlConv, 0)
  const treatmentConversions = points.reduce((s, d) => s + d.treatmentConv, 0)

  const controlRate = controlUsers ? controlConversions / controlUsers : 0
  const treatmentRate = treatmentUsers ? treatmentConversions / treatmentUsers : 0
  const difference = treatmentRate - controlRate

  const vC = controlRate * (1 - controlRate)
  const vT = treatmentRate * (1 - treatmentRate)
  const seWelch =
    controlUsers && treatmentUsers ? Math.sqrt(vC / controlUsers + vT / treatmentUsers) : 0
  const tStat = seWelch ? difference / seWelch : 0
  const pValue = seWelch ? twoSidedP(tStat) : 1

  const pooledRate =
    (controlConversions + treatmentConversions) / (controlUsers + treatmentUsers || 1)
  const seZ =
    controlUsers && treatmentUsers
      ? Math.sqrt(pooledRate * (1 - pooledRate) * (1 / controlUsers + 1 / treatmentUsers))
      : 0
  const zStat = seZ ? difference / seZ : 0

  const ciLow = difference - 1.96 * seWelch
  const ciHigh = difference + 1.96 * seWelch

  return {
    controlUsers,
    treatmentUsers,
    totalUsers: controlUsers + treatmentUsers,
    controlConversions,
    treatmentConversions,
    controlRate,
    treatmentRate,
    difference,
    differencePct: difference * 100,
    tStat,
    pValue,
    zStat,
    ciLow,
    ciHigh,
    significant: pValue < 0.05,
    pooledRate,
  }
}

export function filterByDate(points: DailyPoint[], start: string, end: string) {
  return points.filter((d) => d.date >= start && d.date <= end)
}

// ---- formatters ------------------------------------------------------------
export const fmtInt = (n: number) => n.toLocaleString("en-US")
export const fmtPct = (n: number, digits = 2) => `${(n * 100).toFixed(digits)}%`
export const fmtPP = (n: number, digits = 3) =>
  `${n >= 0 ? "+" : ""}${(n * 100).toFixed(digits)} pp`
export const fmtNum = (n: number, digits = 4) => n.toFixed(digits)
