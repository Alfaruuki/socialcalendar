"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type SocialTabKey =
  | "x-updates"
  | "facebook-updates"
  | "instagram-updates"
  | "tiktok-updates"

type SocialPostRow = {
  date: string
  content: string
  link: string
  engagement: number
  reach: number
  clicks: number
  likes: number
  comments: number
  shares: number
}

type SocialUpdatesTableProps = {
  socialTab: SocialTabKey
  tableHeaderRowClass: string
  initialRows: SocialPostRow[]
}

type FetchState = {
  loading: boolean
  error?: string
  note?: string
}

type SocialPlatform = "facebook" | "x" | "instagram" | "tiktok"

const platformByTab: Record<SocialTabKey, SocialPlatform> = {
  "facebook-updates": "facebook",
  "x-updates": "x",
  "instagram-updates": "instagram",
  "tiktok-updates": "tiktok",
}

const placeholderByTab: Record<SocialTabKey, string> = {
  "facebook-updates": "Paste Facebook post link to auto-fetch metrics",
  "x-updates": "Paste X post link to auto-fetch metrics",
  "instagram-updates": "Paste Instagram post link to auto-fetch metrics",
  "tiktok-updates": "Paste TikTok post link to auto-fetch metrics",
}

const loadingTextByTab: Record<SocialTabKey, string> = {
  "facebook-updates": "Fetching Facebook metrics...",
  "x-updates": "Fetching X metrics...",
  "instagram-updates": "Fetching Instagram metrics...",
  "tiktok-updates": "Fetching TikTok metrics...",
}

const toDMY = (isoDate?: string) => {
  if (!isoDate) return ""
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ""
  const dd = String(date.getDate()).padStart(2, "0")
  const mm = String(date.getMonth() + 1).padStart(2, "0")
  const yyyy = date.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

export function SocialUpdatesTable({
  socialTab,
  tableHeaderRowClass,
  initialRows,
}: SocialUpdatesTableProps) {
  const [rows, setRows] = useState<SocialPostRow[]>(initialRows)
  const [fetchByRow, setFetchByRow] = useState<Record<number, FetchState>>({})

  const setRowField = <K extends keyof SocialPostRow>(
    rowIndex: number,
    key: K,
    value: SocialPostRow[K]
  ) => {
    setRows((prev) =>
      prev.map((row, index) => (index === rowIndex ? { ...row, [key]: value } : row))
    )
  }

  const applyPlatformMetrics = async (rowIndex: number, link: string) => {
    const trimmedLink = link.trim()
    if (!trimmedLink) return

    const platform = platformByTab[socialTab]

    setFetchByRow((prev) => ({
      ...prev,
      [rowIndex]: { loading: true },
    }))

    try {
      const response = await fetch("/api/social/post-metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, url: trimmedLink }),
      })

      const result = (await response.json()) as {
        error?: string
        note?: string
        likes?: number
        comments?: number
        shares?: number
        views?: number
        reach?: number
        clicks?: number
        message?: string
        createdTime?: string
      }

      if (!response.ok) {
        throw new Error(result.error || "Unable to fetch metrics")
      }

      setRows((prev) =>
        prev.map((row, index) => {
          if (index !== rowIndex) return row

          const likes = result.likes ?? row.likes
          const comments = result.comments ?? row.comments
          const shares = result.shares ?? row.shares
          const clicks = result.clicks ?? row.clicks
          const reach = result.reach ?? row.reach
          const engagement = likes + comments + shares

          return {
            ...row,
            likes,
            comments,
            shares,
            clicks,
            reach,
            engagement,
            content: result.message?.trim() ? result.message : row.content,
            date: result.createdTime ? toDMY(result.createdTime) : row.date,
          }
        })
      )

      setFetchByRow((prev) => ({
        ...prev,
        [rowIndex]: {
          loading: false,
          note: result.note,
        },
      }))
    } catch (error) {
      setFetchByRow((prev) => ({
        ...prev,
        [rowIndex]: {
          loading: false,
          error: error instanceof Error ? error.message : "Fetch failed",
        },
      }))
    }
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className={tableHeaderRowClass}>
          {["DATE", "CONTENT", "LINK", "ENGAGEMENT", "REACH", "CLICKS", "LIKES", "COMMENTS", "SHARES", "ACTIONS"].map(
            (header) => (
              <TableHead key={header} className="h-12 px-4 text-base font-semibold text-white">
                {header}
              </TableHead>
            )
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow
            key={`${row.date}-${index}`}
            className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}
          >
            <TableCell className="px-4 py-3">
              <Input
                value={row.date}
                onChange={(event) => setRowField(index, "date", event.target.value)}
                className="h-10 text-base"
              />
            </TableCell>
            <TableCell className="px-4 py-3">
              <textarea
                rows={2}
                value={row.content}
                onChange={(event) => setRowField(index, "content", event.target.value)}
                className="w-full min-w-[260px] resize-none rounded-lg border border-input bg-white px-3 py-2 text-base text-slate-900 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </TableCell>
            <TableCell className="px-4 py-3 align-top">
              <Input
                value={row.link}
                onChange={(event) => setRowField(index, "link", event.target.value)}
                onPaste={(event) => {
                  const pasted = event.clipboardData.getData("text")
                  window.setTimeout(() => {
                    const finalLink = pasted || (event.currentTarget as HTMLInputElement).value
                    applyPlatformMetrics(index, finalLink)
                  }, 0)
                }}
                onBlur={() => applyPlatformMetrics(index, row.link)}
                className="h-10 min-w-[220px] text-base"
                placeholder={placeholderByTab[socialTab]}
              />
              <p className={`mt-1 text-xs ${fetchByRow[index]?.error ? "text-red-600" : "text-slate-500"}`}>
                {fetchByRow[index]?.loading
                  ? loadingTextByTab[socialTab]
                  : fetchByRow[index]?.error
                    ? fetchByRow[index]?.error
                    : fetchByRow[index]?.note ?? ""}
              </p>
            </TableCell>
            <TableCell className="px-4 py-3">
              <Input
                type="number"
                value={row.engagement}
                onChange={(event) => setRowField(index, "engagement", Number(event.target.value) || 0)}
                className="h-10 min-w-[90px] text-base"
              />
            </TableCell>
            <TableCell className="px-4 py-3">
              <Input
                type="number"
                value={row.reach}
                onChange={(event) => setRowField(index, "reach", Number(event.target.value) || 0)}
                className="h-10 min-w-[90px] text-base"
              />
            </TableCell>
            <TableCell className="px-4 py-3">
              <Input
                type="number"
                value={row.clicks}
                onChange={(event) => setRowField(index, "clicks", Number(event.target.value) || 0)}
                className="h-10 min-w-[90px] text-base"
              />
            </TableCell>
            <TableCell className="px-4 py-3">
              <Input
                type="number"
                value={row.likes}
                onChange={(event) => setRowField(index, "likes", Number(event.target.value) || 0)}
                className="h-10 min-w-[90px] text-base"
              />
            </TableCell>
            <TableCell className="px-4 py-3">
              <Input
                type="number"
                value={row.comments}
                onChange={(event) => setRowField(index, "comments", Number(event.target.value) || 0)}
                className="h-10 min-w-[90px] text-base"
              />
            </TableCell>
            <TableCell className="px-4 py-3">
              <Input
                type="number"
                value={row.shares}
                onChange={(event) => setRowField(index, "shares", Number(event.target.value) || 0)}
                className="h-10 min-w-[90px] text-base"
              />
            </TableCell>
            <TableCell className="px-4 py-3">
              <button className="text-red-500 hover:text-red-600" type="button">
                <Trash2 className="size-4" />
              </button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
