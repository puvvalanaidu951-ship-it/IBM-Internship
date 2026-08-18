/**
 * Processes the real A/B test dataset (data/ab_data-d17ca1.xlsx) into a
 * committed JSON summary consumed by the dashboard. Run with:
 *   node scripts/process-ab-data.mjs
 *
 * All statistics are computed from the actual dataset — nothing is invented.
 */
import { read, utils } from "xlsx"
import { readFileSync, writeFileSync, mkdirSync } from "fs"

const SRC = "data/ab_data-d17ca1.xlsx"
const OUT = "lib/ab-results.json"

// ---- helpers ---------------------------------------------------------------

// Standard normal CDF via error function approximation (Abramowitz & Stegun 7.1.26)
function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989422804014327 * Math.exp(-(z * z) / 2)
  let p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  if (z > 0) p = 1 - p
  return p
}

// Two-sided p-value from a normal/large-df t statistic
function twoSidedP(z) {
  return 2 * (1 - normCdf(Math.abs(z)))
}

// ---- load ------------------------------------------------------------------

const wb = read(readFileSync(SRC), { cellDates: true })
const rows = utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]])
const rawCount = rows.length

// ---- cleaning --------------------------------------------------------------
// A row is aligned when group/landing_page are consistent:
//   control  <-> old_page
//   treatment <-> new_page
function aligned(r) {
  const isTreatment = r.group === "treatment"
  const isNewPage = r.landing_page === "new_page"
  return isTreatment === isNewPage
}

const mismatchRows = rows.filter((r) => !aligned(r))
const alignedRows = rows.filter(aligned)

// Deduplicate users (keep first occurrence). Count users seen more than once.
const seen = new Set()
const dupUsers = new Set()
const cleaned = []
for (const r of alignedRows) {
  if (seen.has(r.user_id)) {
    dupUsers.add(r.user_id)
    continue
  }
  seen.add(r.user_id)
  cleaned.push(r)
}

const cleanCount = cleaned.length
const removed = rawCount - cleanCount

// ---- group stats -----------------------------------------------------------
function summarize(group) {
  const g = cleaned.filter((r) => r.group === group)
  const n = g.length
  const conversions = g.reduce((s, r) => s + (Number(r.converted) || 0), 0)
  return { n, conversions, rate: conversions / n }
}

const control = summarize("control")
const treatment = summarize("treatment")

const diff = treatment.rate - control.rate // treatment - control

// ---- Welch's t-test (Bernoulli treated as samples) -------------------------
// var of a Bernoulli sample ~ p(1-p); Welch uses per-group variance/n
const vC = control.rate * (1 - control.rate)
const vT = treatment.rate * (1 - treatment.rate)
const seWelch = Math.sqrt(vC / control.n + vT / treatment.n)
const tStat = diff / seWelch

// Welch-Satterthwaite df (very large here -> effectively normal)
const df =
  Math.pow(vC / control.n + vT / treatment.n, 2) /
  (Math.pow(vC / control.n, 2) / (control.n - 1) + Math.pow(vT / treatment.n, 2) / (treatment.n - 1))

const pValue = twoSidedP(tStat)

// ---- Two-proportion z-test (pooled) ----------------------------------------
const pooled = (control.conversions + treatment.conversions) / (control.n + treatment.n)
const seZ = Math.sqrt(pooled * (1 - pooled) * (1 / control.n + 1 / treatment.n))
const zStat = diff / seZ
const zP = twoSidedP(zStat)

// ---- 95% CI for the difference (unpooled SE) -------------------------------
const ciLow = diff - 1.96 * seWelch
const ciHigh = diff + 1.96 * seWelch

// ---- daily trend -----------------------------------------------------------
const byDay = new Map()
for (const r of cleaned) {
  const ts = r.timestamp instanceof Date ? r.timestamp : new Date(r.timestamp)
  const day = ts.toISOString().slice(0, 10)
  if (!byDay.has(day)) {
    byDay.set(day, {
      date: day,
      controlUsers: 0,
      controlConv: 0,
      treatmentUsers: 0,
      treatmentConv: 0,
    })
  }
  const d = byDay.get(day)
  if (r.group === "control") {
    d.controlUsers++
    d.controlConv += Number(r.converted) || 0
  } else {
    d.treatmentUsers++
    d.treatmentConv += Number(r.converted) || 0
  }
}
const daily = [...byDay.values()]
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((d) => ({
    date: d.date,
    controlUsers: d.controlUsers,
    treatmentUsers: d.treatmentUsers,
    controlConv: d.controlConv,
    treatmentConv: d.treatmentConv,
    controlRate: d.controlConv / d.controlUsers,
    treatmentRate: d.treatmentConv / d.treatmentUsers,
  }))

const dates = daily.map((d) => d.date)

// ---- assemble --------------------------------------------------------------
const result = {
  generatedAt: new Date().toISOString(),
  source: SRC,
  dataQuality: {
    rawRecords: rawCount,
    cleanRecords: cleanCount,
    recordsRemoved: removed,
    duplicateUsers: dupUsers.size,
    mismatches: mismatchRows.length,
    retention: cleanCount / rawCount,
  },
  totals: {
    totalUsers: cleanCount,
    controlUsers: control.n,
    treatmentUsers: treatment.n,
    controlConversions: control.conversions,
    treatmentConversions: treatment.conversions,
  },
  conversion: {
    controlRate: control.rate,
    treatmentRate: treatment.rate,
    difference: diff,
    differencePct: diff * 100,
  },
  stats: {
    alpha: 0.05,
    welch: { tStat, df, pValue },
    zTest: { zStat, pValue: zP, pooledRate: pooled },
    ci95: { low: ciLow, high: ciHigh },
    significant: pValue < 0.05,
  },
  dateRange: { start: dates[0], end: dates[dates.length - 1] },
  daily,
}

mkdirSync("lib", { recursive: true })
writeFileSync(OUT, JSON.stringify(result, null, 2))

console.log("Wrote", OUT)
console.log(
  JSON.stringify(
    {
      dataQuality: result.dataQuality,
      totals: result.totals,
      conversion: result.conversion,
      stats: result.stats,
      dateRange: result.dateRange,
      days: daily.length,
    },
    null,
    2,
  ),
)
