"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  type LucideIcon,
  MonitorPlay,
  Tv,
  LogOut,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { backendFetch } from "@/lib/backend-url"
import { clearAuthSession } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

type SidebarTab = {
  label: string
  key?: string
}

type SidebarNavProps = {
  tabs: SidebarTab[]
  activeTab: string
  currentProjectId?: string | null
}

type ProjectCalendarItem = {
  id: number
  projectName: string
}

type CurrentUser = {
  id: number
  fullName: string
  email: string
}

const iconMap: Record<string, LucideIcon> = {
  guide: BookOpen,
  analytics: BarChart3,
  weekly: ListChecks,
  schedule: LayoutDashboard,
  monthly: CalendarDays,
  content: FolderOpen,
  "facebook-updates": MonitorPlay,
  "instagram-updates": MonitorPlay,
  "tiktok-updates": Tv,
  "x-updates": Tv,
}

export function SidebarNav({ tabs, activeTab, currentProjectId = null }: SidebarNavProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(true)
  const [projects, setProjects] = useState<ProjectCalendarItem[]>([])
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const response = await backendFetch("/api/project-calendars")
        const data = (await response.json()) as { items?: ProjectCalendarItem[] }

        if (response.ok && Array.isArray(data.items)) {
          setProjects(data.items)
        }
      } catch {
        setProjects([])
      }
    }

    const loadCurrentUser = async () => {
      try {
        const response = await backendFetch("/api/current-user")
        const data = (await response.json()) as CurrentUser | null

        if (response.ok && data) {
          setCurrentUser(data)
        }
      } catch {
        setCurrentUser(null)
      }
    }

    loadProjects()
    loadCurrentUser()
  }, [])

  const handleLogout = () => {
    clearAuthSession()
    router.push("/?tab=guide")
    router.refresh()
  }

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
        <div className="border-b border-slate-200 px-4 py-4">
          <div className="flex items-center justify-between">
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

          <div className="mt-3 space-y-3">
            <Link
              href="/new-project-calendar"
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <PlusCircle className="size-4" />
              <span>NEW PROJECT CALENDAR</span>
            </Link>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Saved Projects
              </p>
              <div className="mt-2 space-y-2">
                {projects.length > 0 ? (
                  projects.map((project) => {
                    const isProjectActive = currentProjectId === String(project.id)

                    return (
                      <Link
                        key={project.id}
                        href={`/?tab=schedule&projectId=${project.id}`}
                        className={cn(
                          "block rounded-md px-3 py-2 text-sm font-medium transition",
                          isProjectActive
                            ? "bg-blue-100 text-blue-800"
                            : "bg-white text-slate-700 hover:bg-slate-100"
                        )}
                      >
                        {project.projectName}
                      </Link>
                    )
                  })
                ) : (
                  <p className="px-1 py-2 text-sm text-slate-500">No saved projects yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {tabs.map((tab) => {
              const href = tab.key
                ? currentProjectId
                  ? `/?tab=${tab.key}&projectId=${currentProjectId}`
                  : `/?tab=${tab.key}`
                : "/?tab=guide"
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

        <div className="border-t border-slate-200 p-4">
          {currentUser ? (
            <div className="space-y-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-sm font-semibold text-slate-900">{currentUser.fullName}</p>
                <p className="text-xs text-slate-500">{currentUser.email}</p>
                <span className="mt-2 inline-block rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800">
                  Free
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <LogOut className="size-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : null}
        </div>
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
