"use client"

import { Menu, Search } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { NAV, type SectionId } from "./sidebar"

export function Topbar({
  title,
  onMenu,
  onNavigate,
  children,
}: {
  title: string
  onMenu: () => void
  onNavigate: (id: SectionId) => void
  children?: React.ReactNode
}) {
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return NAV.filter((n) => n.label.toLowerCase().includes(q))
  }, [query])

  function go(id: SectionId) {
    onNavigate(id)
    setQuery("")
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border glass">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <button
          className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary lg:hidden"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            E-Commerce A/B Testing
          </p>
          <h1 className="truncate text-base font-semibold tracking-tight text-foreground">{title}</h1>
        </div>

        <div className="relative ml-auto hidden max-w-xs flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              blurTimer.current = setTimeout(() => setOpen(false), 120)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && matches[0]) go(matches[0].id)
            }}
            placeholder="Search sections…"
            className="w-full rounded-lg border border-input bg-secondary/60 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
            aria-label="Search sections"
          />
          {open && matches.length > 0 ? (
            <div
              className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-lg border border-border glass shadow-xl"
              onMouseDown={() => blurTimer.current && clearTimeout(blurTimer.current)}
            >
              {matches.map((m) => {
                const Icon = m.icon
                return (
                  <button
                    key={m.id}
                    onClick={() => go(m.id)}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-foreground hover:bg-secondary"
                  >
                    <Icon className="size-4 text-muted-foreground" />
                    {m.label}
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>

        <div className="ml-auto flex items-center gap-3 sm:ml-0">
          {children}
          <div className="flex items-center gap-2.5 rounded-lg border border-border bg-secondary/60 py-1.5 pl-1.5 pr-3">
            <span className="grid size-7 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
              DS
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="text-xs font-medium text-foreground">Data Scientist</p>
              <p className="text-[10px] text-muted-foreground">Analyst</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
