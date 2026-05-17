"use client"

import { Fragment, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, Wand2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { backendFetch } from "@/lib/backend-url"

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

type ScheduleTableProps = {
  initialPosts: SchedulePost[]
  weekStartDateISO: string
  projectId?: string | null
}

const normalizeStatus = (message: string): SchedulePost["status"] =>
  message.trim() ? "available" : "pending"

const getQualityScore = (post: Pick<SchedulePost, "hookChecked" | "valueChecked" | "ctaChecked" | "formatFitChecked">) =>
  [post.hookChecked, post.valueChecked, post.ctaChecked, post.formatFitChecked].filter(Boolean).length

const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Monday",
  "Tuesday",
]
const themes = [
  "Expose & Protect",
  "Money Math",
  "The Direct Link",
  "Victory Stories",
  "Engagement",
  "Lifestyle/Aspiration",
]
const formats = [
  "Reel (60-90s script)",
  "Carousel (5-8 slides)",
  "Single Image + Caption",
  "Screenshot/Story",
  "Poll/Interactive",
  "Image/Reel",
]

const themeToId: Record<string, string> = {
  "Expose & Protect": "expose-protect",
  "Money Math": "money-math",
  "The Direct Link": "direct-link",
  "Victory Stories": "victory-stories",
  "Engagement": "engagement",
  "Lifestyle/Aspiration": "lifestyle-aspiration",
}

const getOrdinalSuffix = (day: number) => {
  if (day === 1 || day === 21 || day === 31) return "st"
  if (day === 2 || day === 22) return "nd"
  if (day === 3 || day === 23) return "rd"
  return "th"
}

const formatDate = (date: Date) => {
  const day = date.getDate()
  const month = date.toLocaleDateString("en-US", { month: "long" })
  const year = date.getFullYear()
  return `${day}${getOrdinalSuffix(day)} ${month}, ${year}`
}

export function ScheduleTable({
  initialPosts,
  weekStartDateISO,
  projectId = null,
}: ScheduleTableProps) {
  const router = useRouter()

  const withScheduleMetadata = (items: Array<Partial<SchedulePost> & Pick<SchedulePost, "message">>) => {
    const baseDate = new Date(weekStartDateISO)

    return items.map((item, index) => {
      const rowDate = new Date(baseDate)
      rowDate.setDate(baseDate.getDate() + index)

      return {
        day: dayNames[index % dayNames.length],
        date: formatDate(rowDate),
        theme: item.theme?.trim() ? item.theme : themes[index % themes.length],
        format: item.format?.trim() ? item.format : formats[index % formats.length],
        message: item.message ?? "",
        status: item.status ?? normalizeStatus(item.message ?? ""),
        hookChecked: item.hookChecked ?? false,
        valueChecked: item.valueChecked ?? false,
        ctaChecked: item.ctaChecked ?? false,
        formatFitChecked: item.formatFitChecked ?? false,
      } satisfies SchedulePost
    })
  }

  const [posts, setPosts] = useState<SchedulePost[]>(() => withScheduleMetadata(initialPosts))
  const [isLoaded, setIsLoaded] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [expandedEditor, setExpandedEditor] = useState<{ index: number; value: string } | null>(null)
  const [aiLoading, setAiLoading] = useState(false)

  useEffect(() => {
    const loadPosts = async () => {
      try {
        if (projectId) {
          const [postsResponse, projectResponse] = await Promise.all([
            backendFetch(`/api/posts?projectId=${projectId}`),
            backendFetch(`/api/project-calendars/${projectId}`),
          ])

          const postsData = (await postsResponse.json()) as {
            items?: Array<{
              day: string
              date_label?: string
              dateLabel?: string
              theme: string
              format: string
              message: string
              post?: string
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

          if (postsResponse.ok && Array.isArray(postsData.items) && postsData.items.length > 0) {
            setPosts(
              postsData.items.map((item) => ({
                day: item.day,
                date: item.date_label ?? item.dateLabel ?? "",
                theme: item.theme,
                format: item.format,
                message: item.message ?? item.post ?? "",
                status: item.status ?? normalizeStatus(item.message ?? item.post ?? ""),
                hookChecked: item.hook_checked ?? item.hookChecked ?? false,
                valueChecked: item.value_checked ?? item.valueChecked ?? false,
                ctaChecked: item.cta_checked ?? item.ctaChecked ?? false,
                formatFitChecked: item.format_fit_checked ?? item.formatFitChecked ?? false,
              }))
            )
            setIsDirty(false)
          } else {
            const projectData = (await projectResponse.json()) as {
              project?: {
                themePlans?: Array<{ theme: string; represents: string; coreExample: string; captionStyle: string }>
              }
            }

            const themePlans = projectData.project?.themePlans ?? []
            if (themePlans.length > 0) {
              setPosts(
                withScheduleMetadata(
                  initialPosts.map((post, index) => ({
                    message: post.message,
                    theme: themePlans[index]?.theme?.trim() ? themePlans[index].theme : post.theme,
                    hookChecked: post.hookChecked,
                    valueChecked: post.valueChecked,
                    ctaChecked: post.ctaChecked,
                    formatFitChecked: post.formatFitChecked,
                  }))
                )
              )
              setIsDirty(false)
            }
          }

          setIsLoaded(true)
          return
        }

        const response = await backendFetch("/api/posts")
        const data = (await response.json()) as {
          items?: Array<{
            day: string
            date_label?: string
            dateLabel?: string
            theme: string
            format: string
            message: string
            post?: string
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

        if (response.ok && Array.isArray(data.items) && data.items.length > 0) {
          setPosts(
            data.items.map((item) => ({
              day: item.day,
              date: item.date_label ?? item.dateLabel ?? "",
              theme: item.theme,
              format: item.format,
              message: item.message ?? item.post ?? "",
              status: item.status ?? normalizeStatus(item.message ?? item.post ?? ""),
              hookChecked: item.hook_checked ?? item.hookChecked ?? false,
              valueChecked: item.value_checked ?? item.valueChecked ?? false,
              ctaChecked: item.cta_checked ?? item.ctaChecked ?? false,
              formatFitChecked: item.format_fit_checked ?? item.formatFitChecked ?? false,
            }))
          )
          setIsDirty(false)
        }
      } catch {
        // Fall back to initial posts when backend is unavailable.
      } finally {
        setIsLoaded(true)
      }
    }

    loadPosts()
  }, [initialPosts, weekStartDateISO, projectId])

  useEffect(() => {
    if (!isLoaded || !isDirty) return

    const syncPosts = async () => {
      try {
        await backendFetch("/api/posts/replace", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectCalendarId: projectId ?? undefined,
            items: posts.map((post) => ({
              day: post.day,
              dateLabel: post.date,
              theme: post.theme,
              format: post.format,
              message: post.message,
              status: post.status,
              hookChecked: post.hookChecked,
              valueChecked: post.valueChecked,
              ctaChecked: post.ctaChecked,
              formatFitChecked: post.formatFitChecked,
            })),
          }),
        })
        setIsDirty(false)
      } catch {
        // Keep the UI responsive even if sync fails.
      }
    }

    syncPosts()
  }, [posts, isLoaded, isDirty, projectId])

  const handleAddPost = () => {
    setIsDirty(true)
    setPosts((prev) => withScheduleMetadata([...prev, { message: "" }]))
  }

  const handleInsertPostAfter = (index: number) => {
    setIsDirty(true)
    setPosts((prev) => {
      const updated = [...prev]
      updated.splice(index + 1, 0, {
        day: "",
        date: "",
        theme: "",
        format: "",
        message: "",
        status: "pending",
        hookChecked: false,
        valueChecked: false,
        ctaChecked: false,
        formatFitChecked: false,
      })

      return withScheduleMetadata(updated)
    })
  }

  const handlePostChange = (index: number, value: string) => {
    setIsDirty(true)
    setPosts((prev) =>
      prev.map((post, i) =>
        i === index
          ? {
              ...post,
              message: value,
              status: normalizeStatus(value),
            }
          : post
      )
    )
  }

  const handleDeletePost = (index: number) => {
    setIsDirty(true)
    setPosts((prev) => withScheduleMetadata(prev.filter((_, i) => i !== index)))
  }

  const handleExpandedEditorChange = (value: string) => {
    if (!expandedEditor) return
    setExpandedEditor((prev) => (prev ? { ...prev, value } : prev))
    handlePostChange(expandedEditor.index, value)
  }

  const handleChecklistChange = (
    index: number,
    key: "hookChecked" | "valueChecked" | "ctaChecked" | "formatFitChecked",
    checked: boolean
  ) => {
    setPosts((prev) =>
      prev.map((post, i) =>
        i === index
          ? {
              ...post,
              [key]: checked,
            }
          : post
      )
    )
  }

  const handleGeneratePost = async () => {
    if (!expandedEditor) return

    const currentPost = posts[expandedEditor.index]
    const topic = currentPost?.theme || "social media engagement"

    setAiLoading(true)
    try {
      const response = await backendFetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, projectName: "Houserite" }),
      })

      if (response.ok) {
        const data = await response.json()
        handleExpandedEditorChange(data.post)
        setExpandedEditor((prev) => (prev ? { ...prev, value: data.post } : prev))
      } else {
        const payload = await response.json().catch(() => null)
        alert(payload?.error || "Failed to generate post. Please try again.")
      }
    } catch (error) {
      console.error("Failed to generate post:", error)
      alert("Failed to generate post. Please try again.")
    } finally {
      setAiLoading(false)
    }
  }

  const handleImprovePost = async () => {
    if (!expandedEditor || !expandedEditor.value.trim()) {
      alert("Please write some content first before improving.")
      return
    }

    setAiLoading(true)
    try {
      const response = await backendFetch("/api/ai/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: expandedEditor.value, projectName: "Houserite" }),
      })

      if (response.ok) {
        const data = await response.json()
        handleExpandedEditorChange(data.post)
        setExpandedEditor((prev) => (prev ? { ...prev, value: data.post } : prev))
      } else {
        const payload = await response.json().catch(() => null)
        alert(payload?.error || "Failed to improve post. Please try again.")
      }
    } catch (error) {
      console.error("Failed to improve post:", error)
      alert("Failed to improve post. Please try again.")
    } finally {
      setAiLoading(false)
    }
  }

  const summary = useMemo(() => {
    const available = posts.filter((row) => row.status === "available").length
    const pending = posts.filter((row) => row.status === "pending").length

    return {
      total: posts.length,
      available,
      pending,
    }
  }, [posts])

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-5xl font-bold tracking-tight text-slate-900">Schedule</h2>
          <p className="mt-1 text-2xl text-slate-800">
            Plan and schedule your posts across all social media platforms
          </p>
        </div>

        <Button
          className="h-11 bg-black px-5 text-lg text-white hover:bg-black/90"
          onClick={handleAddPost}
          type="button"
        >
          <Plus className="mr-1 size-5" />
          Add Post
        </Button>
      </div>

      <Card className="overflow-hidden bg-white">
        <CardContent className="p-0">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="bg-slate-100 hover:bg-slate-100">
                <TableHead className="h-12 w-[130px] px-3 text-base font-semibold text-slate-900">
                  DAY
                </TableHead>
                <TableHead className="h-12 w-[170px] px-3 text-base font-semibold text-slate-900">
                  DATE
                </TableHead>
                <TableHead className="h-12 w-[240px] px-3 text-base font-semibold text-slate-900">
                  THEME
                </TableHead>
                <TableHead className="h-12 w-[220px] px-3 text-base font-semibold text-slate-900">
                  FORMAT
                </TableHead>
                <TableHead className="h-12 px-4 text-base font-semibold text-slate-900">
                  POST
                </TableHead>
                <TableHead className="h-12 w-[120px] px-3 text-base font-semibold text-slate-900">
                  STATUS
                </TableHead>
                <TableHead className="h-12 w-[90px] px-3 text-base font-semibold text-slate-900">
                  ACTIONS
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post, index) => (
                <Fragment key={`${post.date}-${index}`}>
                  <TableRow className="h-[90px]">
                    <TableCell className="px-3 align-middle">
                      <Input
                        value={post.day}
                        readOnly
                        className="h-10 w-full min-w-0 border-slate-300 bg-slate-100 text-base font-medium text-slate-900"
                      />
                    </TableCell>
                    <TableCell className="px-3 align-middle">
                      <Input
                        value={post.date}
                        readOnly
                        className="h-10 w-full min-w-0 border-slate-300 bg-slate-100 text-base font-medium text-slate-900"
                      />
                    </TableCell>
                    <TableCell className="px-3 align-middle">
                      <button
                        onClick={() => {
                          const params = new URLSearchParams({
                            tab: "themes",
                            theme: post.theme,
                          })

                          if (projectId) {
                            params.set("projectId", projectId)
                          }

                          const themeId = themeToId[post.theme]
                          const hash = themeId ? `#${themeId}` : ""
                          router.push(`/?${params.toString()}${hash}`)
                        }}
                        className="h-10 w-full cursor-pointer rounded-lg border border-slate-300 bg-slate-100 px-2 text-base font-semibold text-blue-700 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-800"
                      >
                        {post.theme}
                      </button>
                    </TableCell>
                    <TableCell className="px-3 align-middle">
                      <Input
                        value={post.format}
                        readOnly
                        className="h-10 w-full min-w-0 border-slate-300 bg-slate-100 text-sm font-medium text-slate-700"
                      />
                    </TableCell>
                    <TableCell className="px-4 align-middle">
                      <textarea
                        value={post.message}
                        readOnly
                        onClick={() => setExpandedEditor({ index, value: post.message })}
                        rows={2}
                        className="w-full min-w-0 max-w-full cursor-zoom-in resize-none rounded-lg border border-input bg-white px-3 py-2 text-base text-slate-900 outline-none transition hover:border-blue-300"
                      />
                    </TableCell>
                    <TableCell className="px-4 align-middle">
                      <span
                        className={`inline-flex w-fit rounded-md px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                          post.status === "available"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {post.status}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 align-middle">
                      <button
                        className="text-red-500 hover:text-red-600"
                        onClick={() => handleDeletePost(index)}
                        type="button"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </TableCell>
                  </TableRow>

                  {index < posts.length - 1 ? (
                    <TableRow className="group h-4 hover:bg-slate-50">
                      <TableCell colSpan={7} className="py-0 text-center">
                        <button
                          type="button"
                          onClick={() => handleInsertPostAfter(index)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-800 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-slate-100"
                        >
                          <Plus className="size-3" />
                          Add row here
                        </button>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="bg-white">
          <CardHeader className="gap-3">
            <CardTitle className="text-4xl text-slate-900">Total Posts</CardTitle>
            <p className="text-5xl font-bold text-blue-600">{summary.total}</p>
          </CardHeader>
        </Card>

        <Card className="bg-white">
          <CardHeader className="gap-3">
            <CardTitle className="text-4xl text-slate-900">Pending</CardTitle>
            <p className="text-5xl font-bold text-amber-600">{summary.pending}</p>
          </CardHeader>
        </Card>

        <Card className="bg-white">
          <CardHeader className="gap-3">
            <CardTitle className="text-4xl text-slate-900">Available</CardTitle>
            <p className="text-5xl font-bold text-emerald-600">{summary.available}</p>
          </CardHeader>
        </Card>
      </div>

      <Dialog
        open={expandedEditor !== null}
        onOpenChange={(open) => {
          if (!open) setExpandedEditor(null)
        }}
      >
        <DialogContent className="max-h-[85vh] max-w-4xl overflow-hidden">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <DialogTitle className="text-xl text-slate-900">
                Edit Post
                {expandedEditor && posts[expandedEditor.index]
                  ? ` • ${posts[expandedEditor.index].day}, ${posts[expandedEditor.index].date}`
                  : ""}
              </DialogTitle>
            </div>
          </DialogHeader>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleGeneratePost}
                disabled={aiLoading}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Wand2 className="size-4" />
                {aiLoading ? "Generating..." : "Suggest"}
              </Button>
              <Button
                onClick={handleImprovePost}
                disabled={aiLoading || !expandedEditor?.value.trim()}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Wand2 className="size-4" />
                {aiLoading ? "Improving..." : "Improve"}
              </Button>
              <div className="ml-auto flex items-center gap-2 text-sm text-slate-600">
                <span>{expandedEditor?.value?.length || 0} characters</span>
              </div>
            </div>

            <textarea
              value={expandedEditor?.value ?? ""}
              onChange={(event) => handleExpandedEditorChange(event.target.value)}
              disabled={aiLoading}
              rows={16}
              className="min-h-[360px] w-full resize-y rounded-lg border border-input bg-white px-4 py-3 text-base text-slate-900 outline-none transition disabled:bg-slate-50 disabled:text-slate-500 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              placeholder="Write your post content here..."
              autoFocus
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
