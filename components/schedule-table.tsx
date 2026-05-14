"use client"

import { useMemo, useState } from "react"
import { Trash2 } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type SchedulePost = {
  day: string
  date: string
  theme: string
  message: string
  status: "pending" | "available"
}

type ScheduleTableProps = {
  initialPosts: SchedulePost[]
}

const normalizeStatus = (message: string): SchedulePost["status"] =>
  message.trim() ? "available" : "pending"

export function ScheduleTable({ initialPosts }: ScheduleTableProps) {
  const [posts, setPosts] = useState<SchedulePost[]>(
    initialPosts.map((post) => ({
      ...post,
      status: normalizeStatus(post.message),
    }))
  )

  const handlePostChange = (index: number, value: string) => {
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
      <Card className="overflow-hidden bg-white">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-100 hover:bg-slate-100">
                <TableHead className="h-12 px-4 text-base font-semibold text-slate-700">
                  DAY
                </TableHead>
                <TableHead className="h-12 px-4 text-base font-semibold text-slate-700">
                  DATE
                </TableHead>
                <TableHead className="h-12 px-4 text-base font-semibold text-slate-700">
                  THEME
                </TableHead>
                <TableHead className="h-12 px-4 text-base font-semibold text-slate-700">
                  POST
                </TableHead>
                <TableHead className="h-12 px-4 text-base font-semibold text-slate-700">
                  STATUS
                </TableHead>
                <TableHead className="h-12 px-4 text-base font-semibold text-slate-700">
                  ACTIONS
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post, index) => (
                <TableRow key={`${post.day}-${post.date}`} className="h-[90px]">
                  <TableCell className="px-4 align-middle">
                    <Input
                      defaultValue={post.day}
                      disabled
                      className="h-10 text-3xl bg-slate-50"
                    />
                  </TableCell>
                  <TableCell className="px-4 align-middle">
                    <Input
                      defaultValue={post.date}
                      disabled
                      className="h-10 max-w-[190px] text-3xl bg-slate-50"
                    />
                  </TableCell>
                  <TableCell className="px-4 align-middle">
                    <Input
                      defaultValue={post.theme}
                      disabled
                      className="h-10 min-w-[230px] text-3xl bg-slate-50 font-semibold text-blue-600"
                    />
                  </TableCell>
                  <TableCell className="px-4 align-middle">
                    <textarea
                      value={post.message}
                      onChange={(event) => handlePostChange(index, event.target.value)}
                      rows={2}
                      className="w-full min-w-[310px] resize-none rounded-lg border border-input bg-white px-3 py-2 text-3xl text-slate-900 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  </TableCell>
                  <TableCell className="px-4 align-middle">
                    <span
                      className={`inline-flex rounded-md px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                        post.status === "available"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {post.status}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 align-middle">
                    <button className="text-red-500 hover:text-red-600" type="button">
                      <Trash2 className="size-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="bg-white">
          <CardHeader className="gap-3">
            <CardTitle className="text-4xl text-slate-700">Total Posts</CardTitle>
            <p className="text-5xl font-bold text-blue-600">{summary.total}</p>
          </CardHeader>
        </Card>

        <Card className="bg-white">
          <CardHeader className="gap-3">
            <CardTitle className="text-4xl text-slate-700">Pending</CardTitle>
            <p className="text-5xl font-bold text-amber-600">{summary.pending}</p>
          </CardHeader>
        </Card>

        <Card className="bg-white">
          <CardHeader className="gap-3">
            <CardTitle className="text-4xl text-slate-700">Available</CardTitle>
            <p className="text-5xl font-bold text-emerald-600">{summary.available}</p>
          </CardHeader>
        </Card>
      </div>
    </>
  )
}
