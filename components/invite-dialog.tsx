"use client"

import { useState, useEffect, useCallback } from "react"
import { UserPlus, Copy, Check, Trash2, Users, RefreshCw, Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { backendFetch } from "@/lib/backend-url"

type Member = {
  id: number
  inviteeEmail: string
  status: "pending" | "accepted"
  token: string
  createdAt: string
  fullName: string | null
  userEmail: string | null
}

type Props = {
  projectId: string | null
  projectName?: string
}

export function InviteDialog({ projectId, projectName }: Props) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [generatedLink, setGeneratedLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [members, setMembers] = useState<Member[]>([])
  const [loadingMembers, setLoadingMembers] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMembers = useCallback(async () => {
    if (!projectId) return
    setLoadingMembers(true)
    try {
      const res = await backendFetch(`/api/project-calendars/${projectId}/members`)
      if (res.ok) {
        const data = await res.json()
        setMembers(data.members ?? [])
      }
    } catch {
      // silently fail
    } finally {
      setLoadingMembers(false)
    }
  }, [projectId])

  useEffect(() => {
    if (open && projectId) {
      fetchMembers()
    }
  }, [open, projectId, fetchMembers])

  const generateLink = async () => {
    if (!projectId) return
    setGenerating(true)
    setError(null)
    setGeneratedLink(null)
    try {
      const res = await backendFetch(`/api/project-calendars/${projectId}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Failed to generate invite")
        return
      }
      const link = `${window.location.origin}/?invite=${data.token}`
      setGeneratedLink(link)
      fetchMembers()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setGenerating(false)
    }
  }

  const copyLink = async () => {
    if (!generatedLink) return
    await navigator.clipboard.writeText(generatedLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const removeMember = async (memberId: number) => {
    if (!projectId) return
    await backendFetch(`/api/project-calendars/${projectId}/members/${memberId}`, {
      method: "DELETE",
    })
    setMembers((prev) => prev.filter((m) => m.id !== memberId))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
        >
          <Users className="size-4" />
          Team
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        {!projectId ? (
          <div className="py-6 text-center">
            <Users className="mx-auto mb-3 size-10 text-slate-300" />
            <p className="text-base font-semibold text-slate-700">No project selected</p>
            <p className="mt-1 text-sm text-slate-500">
              Open a project from the sidebar first, then use Team to invite collaborators.
            </p>
          </div>
        ) : (
          <>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Users className="size-5 text-blue-600" />
            Manage Team
          </DialogTitle>
          {projectName && (
            <p className="text-sm text-slate-500">
              Project: <span className="font-medium text-slate-700">{projectName}</span>
            </p>
          )}
        </DialogHeader>

        {/* Invite section */}
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
              <UserPlus className="size-4 text-blue-600" />
              Invite a team member
            </p>
            <div className="space-y-2">
              <Label htmlFor="invite-email" className="text-xs text-slate-600">
                Email (optional — just for your reference)
              </Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-9 text-sm"
              />
              <Button
                onClick={generateLink}
                disabled={generating}
                size="sm"
                className="w-full gap-1.5 bg-blue-600 hover:bg-blue-700"
              >
                {generating ? (
                  <RefreshCw className="size-3.5 animate-spin" />
                ) : (
                  <Link2 className="size-3.5" />
                )}
                Generate Invite Link
              </Button>
            </div>

            {error && (
              <p className="mt-2 text-xs text-red-600">{error}</p>
            )}

            {generatedLink && (
              <div className="mt-3 space-y-1.5">
                <p className="text-xs font-medium text-slate-600">Share this link:</p>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={generatedLink}
                    className="h-8 flex-1 bg-white text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyLink}
                    className="h-8 shrink-0 px-2"
                  >
                    {copied ? (
                      <Check className="size-3.5 text-green-600" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-slate-500">
                  The link is valid for anyone you share it with. They must be logged in to accept.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Members list */}
        <Separator />
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">
              Team members ({members.length})
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchMembers}
              disabled={loadingMembers}
              className="h-7 px-2 text-xs text-slate-500"
            >
              <RefreshCw className={`size-3 ${loadingMembers ? "animate-spin" : ""}`} />
            </Button>
          </div>

          {members.length === 0 ? (
            <p className="py-3 text-center text-sm text-slate-400">
              No team members yet. Generate an invite link above.
            </p>
          ) : (
            <ul className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {m.fullName ?? m.userEmail ?? m.inviteeEmail ?? "Invite sent"}
                    </p>
                    {m.userEmail && m.userEmail !== m.inviteeEmail && m.inviteeEmail && (
                      <p className="truncate text-xs text-slate-500">{m.inviteeEmail}</p>
                    )}
                    <span
                      className={`mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-xs font-medium ${
                        m.status === "accepted"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {m.status === "accepted" ? "Active" : "Pending"}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeMember(m.id)}
                    className="ml-2 h-7 w-7 shrink-0 p-0 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
