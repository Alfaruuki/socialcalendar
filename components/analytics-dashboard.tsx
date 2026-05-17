"use client"

import { useEffect, useMemo, useState } from "react"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { backendFetch } from "@/lib/backend-url"

type AnalyticsDashboardProps = {
  projectId?: string | null
}

type SchedulePost = {
  date?: string
  date_label?: string
  dateLabel?: string
  message?: string
  post?: string
  theme?: string
  format?: string
  day?: string
  planner_name?: string
  plannerName?: string
  planner_post_count?: number
  plannerPostCount?: number
  status: "pending" | "available"
}

const parseScheduleDate = (value: string | null | undefined): Date | null => {
  if (!value) return null
  const match = value.match(/^(\d+)(st|nd|rd|th)\s+([A-Za-z]+),\s+(\d{4})$/)
  if (!match) return null
  const day = Number.parseInt(match[1], 10)
  const monthName = match[3]
  const year = Number.parseInt(match[4], 10)
  const parsed = new Date(`${monthName} ${day}, ${year}`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const getStartOfWeek = (date: Date) => {
  const copy = new Date(date)
  const d = copy.getDay()
  const diff = copy.getDate() - d + (d === 0 ? -6 : 1)
  return new Date(copy.getFullYear(), copy.getMonth(), diff)
}

const formatWeekLabel = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric" })

export function AnalyticsDashboard({ projectId = null }: AnalyticsDashboardProps) {
  const [posts, setPosts] = useState<SchedulePost[]>([])

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const endpoint = projectId
          ? `/api/posts?projectId=${encodeURIComponent(projectId)}`
          : "/api/posts"
        const response = await backendFetch(endpoint)
        const data = (await response.json()) as { items?: SchedulePost[] }
        if (!response.ok) { setPosts([]); return }
        setPosts(Array.isArray(data.items) ? data.items : [])
      } catch {
        setPosts([])
      }
    }
    loadPosts()
  }, [projectId])

  const metrics = useMemo(() => {
    const getPostContent = (post: SchedulePost) => (post.message ?? post.post ?? "").trim()
    const getPlannerName = (post: SchedulePost) =>
      (post.planner_name ?? post.plannerName ?? "Unknown").trim() || "Unknown"

    const getTopPlanner = (plannerPosts: SchedulePost[]) => {
      const plannerCounts = new Map<string, number>()
      for (const post of plannerPosts) {
        const planner = getPlannerName(post)
        plannerCounts.set(planner, (plannerCounts.get(planner) ?? 0) + 1)
      }

      return Array.from(plannerCounts.entries())
        .sort((a, b) => {
          if (b[1] !== a[1]) return b[1] - a[1]
          if (a[0] === "Unknown" && b[0] !== "Unknown") return 1
          if (b[0] === "Unknown" && a[0] !== "Unknown") return -1
          return a[0].localeCompare(b[0])
        })[0] ?? null
    }

    const totalPosts = posts.length
    const withContent = posts.filter((p) => getPostContent(p).length > 0).length
    const emptySlots = totalPosts - withContent
    const consistencyRate = totalPosts ? Math.round((withContent / totalPosts) * 100) : 0

    // Average message length (word count)
    const messagesWithContent = posts.filter((p) => getPostContent(p).length > 0)
    const avgWordCount = messagesWithContent.length
      ? Math.round(
          messagesWithContent.reduce((sum, p) => sum + getPostContent(p).split(/\s+/).length, 0) /
            messagesWithContent.length
        )
      : 0

    // Theme frequency
    const themeCounts = new Map<string, number>()
    for (const p of posts) {
      if (!p.theme) continue
      themeCounts.set(p.theme, (themeCounts.get(p.theme) ?? 0) + 1)
    }
    const topTheme = Array.from(themeCounts.entries()).sort((a, b) => b[1] - a[1])[0] ?? null

    // Top planner by written posts: overall, this week, this month
    const writtenPosts = posts.filter((post) => getPostContent(post).length > 0)
    const topPlannerOverall = getTopPlanner(writtenPosts)

    const now = new Date()
    const currentWeekStart = getStartOfWeek(now)
    const currentWeekEnd = new Date(currentWeekStart)
    currentWeekEnd.setDate(currentWeekEnd.getDate() + 6)

    const writtenPostsThisWeek = writtenPosts.filter((post) => {
      const parsed = parseScheduleDate(post.date_label ?? post.dateLabel ?? post.date)
      if (!parsed) return false
      return parsed >= currentWeekStart && parsed <= currentWeekEnd
    })
    const topPlannerWeek = getTopPlanner(writtenPostsThisWeek)

    const writtenPostsThisMonth = writtenPosts.filter((post) => {
      const parsed = parseScheduleDate(post.date_label ?? post.dateLabel ?? post.date)
      if (!parsed) return false
      return parsed.getMonth() === now.getMonth() && parsed.getFullYear() === now.getFullYear()
    })
    const topPlannerMonth = getTopPlanner(writtenPostsThisMonth)

    // Day-of-week breakdown (filled posts only)
    const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    const dayFilled = new Map<string, number>()
    for (const p of posts) {
      if (!getPostContent(p)) continue
      const dayKey = p.day ?? "Unknown"
      dayFilled.set(dayKey, (dayFilled.get(dayKey) ?? 0) + 1)
    }
    const bestDay = Array.from(dayFilled.entries()).sort((a, b) => b[1] - a[1])[0] ?? null

    // Streak calculation
    const daysWithContentSet = new Set(
      posts
        .filter((p) => getPostContent(p).length > 0)
        .map((p) => {
          const parsed = parseScheduleDate(p.date_label ?? p.dateLabel ?? p.date)
          return parsed ? parsed.toDateString() : null
        })
        .filter((v): v is string => Boolean(v))
    )
    const sortedDays = Array.from(daysWithContentSet)
      .map((v) => new Date(v))
      .sort((a, b) => a.getTime() - b.getTime())

    let longestStreak = 0
    let currentStreak = 0
    let currentActiveStreak = 0
    for (let i = 0; i < sortedDays.length; i++) {
      if (i === 0) { currentStreak = 1 }
      else {
        const diffDays = Math.round((sortedDays[i].getTime() - sortedDays[i - 1].getTime()) / (1000 * 60 * 60 * 24))
        currentStreak = diffDays === 1 ? currentStreak + 1 : 1
      }
      longestStreak = Math.max(longestStreak, currentStreak)
      if (i === sortedDays.length - 1) currentActiveStreak = currentStreak
    }

    // Weekly trend
    const postsWithParsedDate = posts
      .map((p) => ({ post: p, parsedDate: parseScheduleDate(p.date_label ?? p.dateLabel ?? p.date) }))
      .filter((item): item is { post: SchedulePost; parsedDate: Date } => Boolean(item.parsedDate))

    const weekBuckets = new Map<string, { weekStart: Date; planned: number; filled: number }>()
    for (const { post, parsedDate } of postsWithParsedDate) {
      const weekStart = getStartOfWeek(parsedDate)
      const weekKey = weekStart.toISOString().slice(0, 10)
      const hasCon = getPostContent(post).length > 0
      const ex = weekBuckets.get(weekKey)
      if (ex) { ex.planned += 1; if (hasCon) ex.filled += 1 }
      else weekBuckets.set(weekKey, { weekStart, planned: 1, filled: hasCon ? 1 : 0 })
    }

    const weeklyTrend = Array.from(weekBuckets.values())
      .sort((a, b) => a.weekStart.getTime() - b.weekStart.getTime())
      .slice(-4)
      .map((week) => ({
        label: formatWeekLabel(week.weekStart),
        planned: week.planned,
        filled: week.filled,
        fillRate: week.planned ? Math.round((week.filled / week.planned) * 100) : 0,
      }))

    // Week-over-week momentum (last 2 weeks)
    let momentum: "up" | "down" | "flat" = "flat"
    if (weeklyTrend.length >= 2) {
      const prev = weeklyTrend[weeklyTrend.length - 2].fillRate
      const curr = weeklyTrend[weeklyTrend.length - 1].fillRate
      if (curr > prev + 5) momentum = "up"
      else if (curr < prev - 5) momentum = "down"
    }

    // Day-of-week consistency table (all 7 days)
    const dayStats = dayOrder.map((day) => {
      const dayPosts = posts.filter((p) => p.day === day)
      const dayFilled2 = dayPosts.filter((p) => getPostContent(p).length > 0).length
      return {
        day: day.slice(0, 3),
        total: dayPosts.length,
        filled: dayFilled2,
        rate: dayPosts.length ? Math.round((dayFilled2 / dayPosts.length) * 100) : 0,
      }
    }).filter((d) => d.total > 0)

    return {
      totalPosts, withContent, emptySlots, consistencyRate,
      avgWordCount, topTheme, bestDay, longestStreak, currentActiveStreak,
      topPlannerOverall, topPlannerWeek, topPlannerMonth, weeklyTrend, momentum, dayStats,
    }
  }, [posts])

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <div>
        <h2 className="text-5xl font-bold tracking-tight text-slate-900">Analytics Dashboard</h2>
        <p className="mt-1 text-2xl text-slate-700">Insights on quantity, consistency, and posting habits.</p>
      </div>

      {/* Row 1 - Core KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Posts Written</CardTitle>
            <p className="text-5xl font-bold text-blue-600">{metrics.withContent}</p>
            <p className="text-sm text-slate-500">{metrics.totalPosts} total slots &middot; {metrics.emptySlots} empty</p>
          </CardHeader>
        </Card>
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Consistency Rate</CardTitle>
            <p className={`text-5xl font-bold ${metrics.consistencyRate >= 75 ? "text-emerald-600" : metrics.consistencyRate >= 40 ? "text-amber-500" : "text-red-500"}`}>
              {metrics.consistencyRate}%
            </p>
            <p className="text-sm text-slate-500">
              {metrics.consistencyRate >= 75 ? "On track" : metrics.consistencyRate >= 40 ? "Needs attention" : "Falling behind"}
            </p>
          </CardHeader>
        </Card>
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Current Streak</CardTitle>
            <p className="text-5xl font-bold text-violet-600">{metrics.currentActiveStreak} day{metrics.currentActiveStreak === 1 ? "" : "s"}</p>
            <p className="text-sm text-slate-500">Longest ever: {metrics.longestStreak} day{metrics.longestStreak === 1 ? "" : "s"}</p>
          </CardHeader>
        </Card>
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Avg Post Length</CardTitle>
            <p className="text-5xl font-bold text-amber-600">{metrics.avgWordCount}</p>
            <p className="text-sm text-slate-500">words per post</p>
          </CardHeader>
        </Card>
      </div>

      {/* Row 2 - Momentum + Highlights */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Week-over-Week</CardTitle>
            <div className="flex items-center gap-2">
              {metrics.momentum === "up" && <TrendingUp className="size-8 text-emerald-500" />}
              {metrics.momentum === "down" && <TrendingDown className="size-8 text-red-500" />}
              {metrics.momentum === "flat" && <Minus className="size-8 text-slate-400" />}
              <p className={`text-3xl font-bold ${metrics.momentum === "up" ? "text-emerald-600" : metrics.momentum === "down" ? "text-red-500" : "text-slate-500"}`}>
                {metrics.momentum === "up" ? "Improving" : metrics.momentum === "down" ? "Declining" : "Steady"}
              </p>
            </div>
            <p className="text-sm text-slate-500">Based on fill rate vs last week</p>
          </CardHeader>
        </Card>
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Top Theme</CardTitle>
            {metrics.topTheme ? (
              <>
                <p className="text-2xl font-bold text-blue-700 leading-tight">{metrics.topTheme[0]}</p>
                <p className="text-sm text-slate-500">{metrics.topTheme[1]} post{metrics.topTheme[1] === 1 ? "" : "s"} planned</p>
              </>
            ) : (
              <p className="text-sm text-slate-400">No data yet</p>
            )}
          </CardHeader>
        </Card>
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Best Day</CardTitle>
            {metrics.bestDay ? (
              <>
                <p className="text-3xl font-bold text-emerald-700">{metrics.bestDay[0]}</p>
                <p className="text-sm text-slate-500">{metrics.bestDay[1]} post{metrics.bestDay[1] === 1 ? "" : "s"} written</p>
              </>
            ) : (
              <p className="text-sm text-slate-400">No data yet</p>
            )}
          </CardHeader>
        </Card>
        <Card className="bg-white">
          <CardHeader className="gap-1 pb-2">
            <CardTitle className="text-lg text-slate-500">Top Post Planner</CardTitle>
            <div className="space-y-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Overall</p>
                {metrics.topPlannerOverall ? (
                  <p className="text-sm text-slate-700">
                    <span className="font-bold text-indigo-700">{metrics.topPlannerOverall[0]}</span> · {metrics.topPlannerOverall[1]} written
                  </p>
                ) : (
                  <p className="text-sm text-slate-400">No data</p>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">This Week</p>
                {metrics.topPlannerWeek ? (
                  <p className="text-sm text-slate-700">
                    <span className="font-bold text-indigo-700">{metrics.topPlannerWeek[0]}</span> · {metrics.topPlannerWeek[1]} written
                  </p>
                ) : (
                  <p className="text-sm text-slate-400">No data</p>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">This Month</p>
                {metrics.topPlannerMonth ? (
                  <p className="text-sm text-slate-700">
                    <span className="font-bold text-indigo-700">{metrics.topPlannerMonth[0]}</span> · {metrics.topPlannerMonth[1]} written
                  </p>
                ) : (
                  <p className="text-sm text-slate-400">No data</p>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Row 3 - 4-Week Fill Rate Trend */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-2xl text-slate-900">4-Week Fill Rate Trend</CardTitle>
        </CardHeader>
        <CardContent>
          {metrics.weeklyTrend.length > 0 ? (
            <div className="space-y-4">
              {metrics.weeklyTrend.map((week) => (
                <div key={week.label} className="space-y-1">
                  <div className="flex items-center justify-between text-sm font-medium text-slate-700">
                    <span>Week of {week.label}</span>
                    <span className="tabular-nums">
                      {week.filled} / {week.planned} posts &middot;{" "}
                      <span className={week.fillRate >= 75 ? "text-emerald-600" : week.fillRate >= 40 ? "text-amber-500" : "text-red-500"}>
                        {week.fillRate}%
                      </span>
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 ${week.fillRate >= 75 ? "bg-emerald-500" : week.fillRate >= 40 ? "bg-amber-400" : "bg-red-400"}`}
                      style={{ width: week.fillRate > 0 ? `${Math.max(week.fillRate, 4)}%` : "0%" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No data yet. Start filling in the Schedule tab.</p>
          )}
        </CardContent>
      </Card>

      {/* Row 4 - Per-Day Breakdown */}
      {metrics.dayStats.length > 0 && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-2xl text-slate-900">Consistency by Day of Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7">
              {metrics.dayStats.map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{d.day}</span>
                  <span className={`text-2xl font-bold ${d.rate >= 75 ? "text-emerald-600" : d.rate >= 40 ? "text-amber-500" : "text-red-500"}`}>
                    {d.rate}%
                  </span>
                  <span className="text-xs text-slate-400">{d.filled}/{d.total}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  )
}
