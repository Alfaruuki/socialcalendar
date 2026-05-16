"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import { backendFetch } from "@/lib/backend-url"

type SchedulePost = {
  day: string
  date: string
  theme: string
  format: string
  message: string
  status: "pending" | "available"
}

type MonthlyCalendarProps = {
  projectId?: string | null
}

// Parse a formatted date string like "14th May, 2026" into { day, month, year }
function parseDateString(dateStr: string): { day: number; month: number; year: number } | null {
  const match = dateStr.match(/^(\d+)[a-z]{2}\s+(\w+),?\s+(\d{4})$/)
  if (!match) return null
  const months: Record<string, number> = {
    January: 1, February: 2, March: 3, April: 4, May: 5, June: 6,
    July: 7, August: 8, September: 9, October: 10, November: 11, December: 12,
  }
  return {
    day: parseInt(match[1], 10),
    month: months[match[2]] ?? 0,
    year: parseInt(match[3], 10),
  }
}

const DAYS_OF_WEEK = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

export function MonthlyCalendar({ projectId = null }: MonthlyCalendarProps) {
  const [schedulePosts, setSchedulePosts] = useState<SchedulePost[]>([])
  const [viewYear, setViewYear] = useState(2026)
  const [viewMonth, setViewMonth] = useState(5) // 1-indexed, May = 5

  useEffect(() => {
    const load = () => {
      const endpoint = projectId
        ? `/api/posts?projectId=${encodeURIComponent(projectId)}`
        : "/api/posts"

      backendFetch(endpoint)
        .then(async (response) => {
          const data = (await response.json()) as {
            items?: Array<{
              day: string
              date_label?: string
              dateLabel?: string
              theme: string
              format: string
              message: string
              status: SchedulePost["status"]
            }>
          }

          if (!response.ok) {
            throw new Error("Unable to load posts")
          }

          setSchedulePosts(
            Array.isArray(data.items)
              ? data.items.map((item) => ({
                  day: item.day,
                  date: item.date_label ?? item.dateLabel ?? "",
                  theme: item.theme,
                  format: item.format,
                  message: item.message,
                  status: item.status ?? "pending",
                }))
              : []
          )
        })
        .catch(() => setSchedulePosts([]))
    }

    load()
  }, [projectId])

  const goToPrev = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear((y) => y - 1) }
    else setViewMonth((m) => m - 1)
  }
  const goToNext = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear((y) => y + 1) }
    else setViewMonth((m) => m + 1)
  }

  // Build a map: day number → posts with content (available) for this month
  const postsByDay = new Map<number, SchedulePost[]>()
  for (const post of schedulePosts) {
    if (!post.message.trim()) continue
    const parsed = parseDateString(post.date)
    if (!parsed) continue
    if (parsed.month !== viewMonth || parsed.year !== viewYear) continue
    const existing = postsByDay.get(parsed.day) ?? []
    postsByDay.set(parsed.day, [...existing, post])
  }

  // Build calendar grid
  const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay() // 0=Sun
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate()
  const daysInPrevMonth = new Date(viewYear, viewMonth - 1, 0).getDate()

  type Cell = { day: number; muted?: boolean }
  const cells: Cell[] = []

  // Leading days from previous month
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, muted: true })
  }
  // Days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d })
  }
  // Trailing days to fill last row
  const remaining = 7 - (cells.length % 7)
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      cells.push({ day: d, muted: true })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-5xl font-bold tracking-tight text-slate-900">
            Monthly Planning Calendar
          </h2>
          <p className="mt-1 text-2xl text-slate-600">
            Map out your content strategy month by month
          </p>
        </div>
        <div className="flex items-center gap-6 pr-2 text-slate-700">
          <button
            className="rounded-full p-1 hover:bg-slate-100"
            aria-label="Previous month"
            onClick={goToPrev}
          >
            <ChevronLeft className="size-6" />
          </button>
          <p className="text-4xl font-semibold">
            {MONTH_NAMES[viewMonth - 1]} {viewYear}
          </p>
          <button
            className="rounded-full p-1 hover:bg-slate-100"
            aria-label="Next month"
            onClick={goToNext}
          >
            <ChevronRight className="size-6" />
          </button>
        </div>
      </div>

      <Card className="overflow-hidden bg-white p-0">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-700 text-white">
          {DAYS_OF_WEEK.map((day) => (
            <div
              key={day}
              className="border-r border-slate-600 px-3 py-2 text-center text-sm font-semibold last:border-r-0 md:text-lg"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((cell, index) => {
            const scheduledPosts = cell.muted ? [] : (postsByDay.get(cell.day) ?? [])
            return (
              <div
                key={`${cell.day}-${index}`}
                className="relative min-h-[130px] border-r border-b border-slate-200 p-2 last:border-r-0"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-lg font-semibold ${
                      cell.muted ? "text-slate-400" : "text-slate-800"
                    }`}
                  >
                    {cell.day}
                  </span>
                </div>

                {scheduledPosts.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {scheduledPosts.map((post, pi) => (
                      <div
                        key={pi}
                        className="rounded px-2 py-1 text-xs font-medium bg-emerald-500 text-white"
                      >
                        <p className="leading-tight font-semibold">{post.theme}</p>
                        <p className="mt-0.5 leading-tight opacity-90 line-clamp-2">{post.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
