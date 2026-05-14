"use client"

import { useState } from "react"
import Link from "next/link"
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  LayoutDashboard,
  ListChecks,
  type LucideIcon,
  MonitorPlay,
  Tv,
} from "lucide-react"

import { cn } from "@/lib/utils"

type SidebarTab = {
  label: string
  key?: string
}

type SidebarNavProps = {
  tabs: SidebarTab[]
  activeTab: string
}

const iconMap: Record<string, LucideIcon> = {
  guide: BookOpen,
  weekly: ListChecks,
  schedule: LayoutDashboard,
  monthly: CalendarDays,
  content: FolderOpen,
  "facebook-updates": MonitorPlay,
  "instagram-updates": MonitorPlay,
  "tiktok-updates": Tv,
  "x-updates": Tv,
}

export function SidebarNav({ tabs, activeTab }: SidebarNavProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed left-4 top-4 z-50 inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
          aria-label="Open sidebar"
        >
          <ChevronRight className="size-5" />
        </button>
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-screen flex-col border-r border-slate-200 bg-white transition-transform duration-300 md:sticky md:top-0 md:translate-x-0",
          isOpen ? "w-72 translate-x-0" : "w-0 -translate-x-full overflow-hidden border-r-0"
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Content Calendar
            </p>
            <h2 className="text-lg font-semibold text-slate-900">Navigation</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Hide sidebar"
          >
            <ChevronLeft className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {tabs.map((tab) => {
              const href = tab.key ? `/?tab=${tab.key}` : "/?tab=guide"
              const Icon = iconMap[tab.key ?? "guide"] ?? LayoutDashboard
              const isActive = tab.key === activeTab

              return (
                <li key={tab.label}>
                  <Link
                    href={href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex size-9 items-center justify-center rounded-lg",
                        isActive ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span>{tab.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </aside>

      {isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/20 md:hidden"
          aria-label="Close sidebar overlay"
        />
      ) : null}
    </>
  )
}
