"use client"

import { useEffect, useMemo, useState } from "react"
import { ExternalLink, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { backendFetch } from "@/lib/backend-url"

type RepositoryItem = {
  type: string
  title: string
  link: string
  snippet: string
  image: string
  expiration: string
}

type SchedulePost = {
  day: string
  date: string
  theme: string
  format: string
  message: string
  status: "pending" | "available"
  hookChecked: boolean
  valueChecked: boolean
  ctaChecked: boolean
  formatFitChecked: boolean
}

type ContentRepositoryProps = {
  initialItems: RepositoryItem[]
  projectId?: string | null
}

const parseScheduleDate = (value: string): Date | null => {
  const match = value.match(/^(\d+)(st|nd|rd|th)\s+([A-Za-z]+),\s+(\d{4})$/)
  if (!match) return null

  const day = Number.parseInt(match[1], 10)
  const monthName = match[3]
  const year = Number.parseInt(match[4], 10)
  const parsed = new Date(`${monthName} ${day}, ${year}`)

  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function ContentRepository({ initialItems, projectId = null }: ContentRepositoryProps) {
  const [schedulePosts, setSchedulePosts] = useState<SchedulePost[]>([])
  const [readyOnly, setReadyOnly] = useState(false)

  useEffect(() => {
    const loadScheduledPosts = () => {
      try {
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
                hook_checked?: boolean
                value_checked?: boolean
                cta_checked?: boolean
                format_fit_checked?: boolean
                hookChecked?: boolean
                valueChecked?: boolean
                ctaChecked?: boolean
                formatFitChecked?: boolean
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
                    hookChecked: item.hook_checked ?? item.hookChecked ?? false,
                    valueChecked: item.value_checked ?? item.valueChecked ?? false,
                    ctaChecked: item.cta_checked ?? item.ctaChecked ?? false,
                    formatFitChecked: item.format_fit_checked ?? item.formatFitChecked ?? false,
                  }))
                : []
            )
          })
          .catch(() => setSchedulePosts([]))
      } catch {
        setSchedulePosts([])
      }
    }

    loadScheduledPosts()
    const intervalId = window.setInterval(loadScheduledPosts, 500)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [projectId])

  const archivedScheduledItems = useMemo<RepositoryItem[]>(() => {
    const qualityScore = (post: SchedulePost) =>
      [post.hookChecked, post.valueChecked, post.ctaChecked, post.formatFitChecked].filter(Boolean).length

    return schedulePosts
      .filter((post) => post.message.trim().length > 0)
      .filter((post) => (readyOnly ? qualityScore(post) >= 4 : true))
      .map((post) => {
        const parsedDate = parseScheduleDate(post.date)
        return {
          post,
          parsedDate,
        }
      })
      .sort((a, b) => (a.parsedDate?.getTime() ?? 0) - (b.parsedDate?.getTime() ?? 0))
      .map(({ post }) => ({
        type: "Scheduled Post",
        title: `${post.theme} (${post.day})`,
        link: "N/A",
        snippet: post.message,
        image: post.format,
        expiration: post.date,
      }))
  }, [schedulePosts])

  const allItems = useMemo(
    () => [...archivedScheduledItems, ...initialItems],
    [archivedScheduledItems, initialItems]
  )

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-5xl font-bold tracking-tight text-slate-900">
            Content Repository
          </h2>
          <p className="mt-1 text-2xl text-slate-600">
            Past scheduled posts are automatically archived here, alongside your assets.
          </p>
        </div>

        <Button className="h-11 px-5 text-lg">
          <Plus className="mr-1 size-5" />
          Add Content
        </Button>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant={readyOnly ? "default" : "outline"}
          className="h-9"
          onClick={() => setReadyOnly((prev) => !prev)}
        >
          {readyOnly ? "Showing Ready for Publishing" : "Show Ready for Publishing Only"}
        </Button>
      </div>

      {archivedScheduledItems.length > 0 ? (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="py-4">
            <p className="text-lg font-medium text-emerald-900">
              {archivedScheduledItems.length} past scheduled post{archivedScheduledItems.length > 1 ? "s" : ""} archived automatically.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <Card className="overflow-hidden bg-[#fdf4e8] p-0">
        <CardContent className="p-0">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="bg-slate-100 hover:bg-slate-100">
                <TableHead className="h-12 w-[130px] px-3 text-base font-semibold text-slate-900">DAY</TableHead>
                <TableHead className="h-12 w-[170px] px-3 text-base font-semibold text-slate-900">DATE</TableHead>
                <TableHead className="h-12 w-[240px] px-3 text-base font-semibold text-slate-900">THEME</TableHead>
                <TableHead className="h-12 w-[220px] px-3 text-base font-semibold text-slate-900">FORMAT</TableHead>
                <TableHead className="h-12 px-3 text-base font-semibold text-slate-900">POST</TableHead>
                <TableHead className="h-12 w-[120px] px-3 text-base font-semibold text-slate-900">STATUS</TableHead>
                <TableHead className="h-12 w-[90px] px-3 text-base font-semibold text-slate-900">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allItems.map((item, index) => {
                const isArchivedPost = item.type === "Scheduled Post"
                const archivedDayMatch = item.title.match(/\(([^)]+)\)$/)
                const dayValue = isArchivedPost ? (archivedDayMatch?.[1] ?? "-") : "-"
                const themeValue = isArchivedPost
                  ? item.title.replace(/\s*\([^)]+\)$/, "")
                  : item.title
                const statusValue = isArchivedPost ? "available" : "asset"

                return (
                  <TableRow
                    key={`${item.title}-${index}`}
                    className={isArchivedPost ? "bg-emerald-50" : index % 2 === 0 ? "bg-[#fdf4e8]" : "bg-[#faedd7]"}
                  >
                    <TableCell className="px-3 py-3 align-middle">
                      <Input value={dayValue} readOnly className="h-10 w-full min-w-0 border-slate-300 bg-slate-100 text-sm" />
                    </TableCell>
                    <TableCell className="px-3 py-3 align-middle">
                      <Input value={item.expiration} readOnly className="h-10 w-full min-w-0 border-slate-300 bg-slate-100 text-sm" />
                    </TableCell>
                    <TableCell className="px-3 py-3 align-middle">
                      <Input value={themeValue} readOnly className="h-10 w-full min-w-0 border-slate-300 bg-slate-100 text-sm font-semibold text-blue-700" />
                    </TableCell>
                    <TableCell className="px-3 py-3 align-middle">
                      <Input value={item.image} readOnly className="h-10 w-full min-w-0 border-slate-300 bg-slate-100 text-sm" />
                    </TableCell>
                    <TableCell className="px-3 py-3 align-middle">
                      <textarea
                        rows={2}
                        defaultValue={item.snippet}
                        className="w-full min-w-0 max-w-full resize-none rounded-lg border border-input bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      />
                    </TableCell>
                    <TableCell className="px-3 py-3 align-middle">
                      <span
                        className={`inline-flex rounded-md px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                          statusValue === "available"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {statusValue}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3 align-middle">
                      <button className="text-red-500 hover:text-red-600">
                        <Trash2 className="size-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-3xl text-blue-900">Content Repository Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1 text-xl text-blue-800">
            <li>• Past scheduled posts are archived automatically.</li>
            <li>• Track all your marketing assets in one centralized location.</li>
            <li>• Use snippets to quickly reuse proven messaging.</li>
            <li>• Keep format and date context for easy repurposing.</li>
          </ul>
        </CardContent>
      </Card>
    </section>
  )
}
