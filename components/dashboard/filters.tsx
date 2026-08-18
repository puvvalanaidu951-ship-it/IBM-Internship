"use client"

import { Calendar, Check, ChevronDown } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

export type DateRange = { start: string; end: string }

export type Preset = { id: string; label: string; range: DateRange }

const fmt = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })

export function DateRangeSelect({
  presets,
  value,
  activeId,
  onChange,
}: {
  presets: Preset[]
  value: DateRange
  activeId: string
  onChange: (p: Preset) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onDoc)
    return () => document.removeEventListener("mousedown", onDoc)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-border bg-secondary/60 px-3 py-2 text-sm text-foreground hover:bg-secondary"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Calendar className="size-4 text-muted-foreground" />
        <span className="hidden font-medium tabular-nums sm:inline">
          {fmt(value.start)} – {fmt(value.end)}
        </span>
        <span className="font-medium sm:hidden">Dates</span>
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div
          className="absolute right-0 top-full z-40 mt-1 w-56 overflow-hidden rounded-xl border border-border glass shadow-xl"
          role="listbox"
        >
          {presets.map((p) => (
            <button
              key={p.id}
              role="option"
              aria-selected={p.id === activeId}
              onClick={() => {
                onChange(p)
                setOpen(false)
              }}
              className={cn(
                "flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm hover:bg-secondary",
                p.id === activeId ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span>
                {p.label}
                <span className="ml-1 font-mono text-[10px] text-muted-foreground tabular-nums">
                  {fmt(p.range.start)}–{fmt(p.range.end)}
                </span>
              </span>
              {p.id === activeId ? <Check className="size-4 text-primary" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export type SegmentState = { control: boolean; treatment: boolean }

export function SegmentControls({
  value,
  onChange,
}: {
  value: SegmentState
  onChange: (v: SegmentState) => void
}) {
  const toggle = (key: keyof SegmentState) => {
    const next = { ...value, [key]: !value[key] }
    // Never allow both off
    if (!next.control && !next.treatment) return
    onChange(next)
  }
  const items: { key: keyof SegmentState; label: string; page: string; color: string }[] = [
    { key: "control", label: "Control", page: "old_page", color: "var(--color-chart-1)" },
    { key: "treatment", label: "Treatment", page: "new_page", color: "var(--color-chart-2)" },
  ]
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">Segments</span>
      {items.map((it) => {
        const on = value[it.key]
        return (
          <button
            key={it.key}
            onClick={() => toggle(it.key)}
            aria-pressed={on}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              on
                ? "border-border bg-secondary text-foreground"
                : "border-dashed border-border/60 text-muted-foreground opacity-60",
            )}
          >
            <span className="size-2.5 rounded-full" style={{ background: it.color, opacity: on ? 1 : 0.4 }} />
            {it.label}
            <span className="font-mono text-[10px] text-muted-foreground">{it.page}</span>
          </button>
        )
      })}
    </div>
  )
}
