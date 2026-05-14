"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type ChecklistItem = {
  id: string
  text: string
}

type WeeklyBlock = {
  title: string
  subtitle: string
  tabLink: string
  items: ChecklistItem[]
}

const weeklyBlocks: WeeklyBlock[] = [
  {
    title: "Monday — Planning",
    subtitle: "Fill Schedule + Monthly Planning Calendar",
    tabLink: "/?tab=schedule",
    items: [
      { id: "monday-schedule", text: "Add this week's posts in Schedule" },
      { id: "monday-monthly", text: "Map posts in Monthly Planning Calendar" },
      { id: "monday-balance", text: "Balance platform mix and publish dates" },
    ],
  },
  {
    title: "During Week — Tracking",
    subtitle: "Update metrics after posts go live",
    tabLink: "/?tab=facebook-updates",
    items: [
      { id: "week-fb", text: "Update Facebook post metrics" },
      { id: "week-ig", text: "Update Instagram post metrics" },
      { id: "week-tt", text: "Update TikTok post metrics" },
      { id: "week-x", text: "Update X post metrics" },
    ],
  },
  {
    title: "Friday — Review",
    subtitle: "Extract winners and prep next week",
    tabLink: "/?tab=x-updates",
    items: [
      { id: "friday-review", text: "Review all platform performance tabs" },
      { id: "friday-winners", text: "Capture top-performing formats/topics" },
      { id: "friday-next", text: "Draft next week's schedule" },
    ],
  },
]

function getWeekKey(date: Date) {
  const copy = new Date(date)
  const day = copy.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  copy.setDate(copy.getDate() + diffToMonday)
  copy.setHours(0, 0, 0, 0)

  const month = String(copy.getMonth() + 1).padStart(2, "0")
  const dayOfMonth = String(copy.getDate()).padStart(2, "0")

  return `${copy.getFullYear()}-${month}-${dayOfMonth}`
}

const STORAGE_PREFIX = "sm-calendar-weekly-checklist"

export function ExecutionTracker() {
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const weekKey = useMemo(() => getWeekKey(new Date()), [])
  const storageKey = `${STORAGE_PREFIX}-${weekKey}`

  const allItems = useMemo(
    () => weeklyBlocks.flatMap((block) => block.items.map((item) => item.id)),
    []
  )

  useEffect(() => {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return

    try {
      const parsed = JSON.parse(raw) as Record<string, boolean>
      setChecked(parsed)
    } catch {
      setChecked({})
    }
  }, [storageKey])

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(checked))
  }, [checked, storageKey])

  const completedCount = allItems.filter((id) => checked[id]).length
  const progress = Math.round((completedCount / allItems.length) * 100)

  const toggleItem = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const markAllDone = () => {
    const next: Record<string, boolean> = {}
    for (const id of allItems) next[id] = true
    setChecked(next)
  }

  const resetWeek = () => {
    setChecked({})
  }

  return (
    <div className="space-y-4">
      <Card className="border-emerald-200 bg-emerald-50">
        <CardHeader>
          <CardTitle className="text-2xl text-emerald-900">This Week's Execution Tracker</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-medium text-emerald-900">
              <span>Progress</span>
              <span>{completedCount}/{allItems.length} complete ({progress}%)</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100">
              <div
                className="h-2 rounded-full bg-emerald-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={markAllDone} className="bg-emerald-700 hover:bg-emerald-800">
              Mark all done
            </Button>
            <Button onClick={resetWeek} variant="outline">
              Reset this week
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {weeklyBlocks.map((block) => (
          <Card key={block.title} className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-slate-900">{block.title}</CardTitle>
              <p className="text-sm text-slate-600">{block.subtitle}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {block.items.map((item) => (
                <label key={item.id} className="flex items-start gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(checked[item.id])}
                    onChange={() => toggleItem(item.id)}
                    className="mt-0.5 size-4 rounded border-slate-300"
                  />
                  <span>{item.text}</span>
                </label>
              ))}

              <Button asChild variant="outline" className="mt-2 w-full">
                <Link href={block.tabLink}>Open related tab</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
