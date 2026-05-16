"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Users, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { backendFetch } from "@/lib/backend-url"

type InviteInfo = {
  id: number
  status: string
  projectName: string
  inviterName: string
  inviteeEmail: string
}

type Props = {
  token: string
}

export function AcceptInviteBanner({ token }: Props) {
  const router = useRouter()
  const [info, setInfo] = useState<InviteInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(false)
  const [done, setDone] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const res = await backendFetch(`/api/invites/${token}`)
        if (res.ok) {
          const data = await res.json()
          setInfo(data)
        } else {
          setErrorMsg("This invite link is invalid or has expired.")
        }
      } catch {
        setErrorMsg("Could not load invite details.")
      } finally {
        setLoading(false)
      }
    }
    fetchInfo()
  }, [token])

  const accept = async () => {
    setAccepting(true)
    setErrorMsg(null)
    try {
      const res = await backendFetch(`/api/invites/${token}/accept`, { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error ?? "Failed to accept invite")
        setAccepting(false)
        return
      }
      setDone(true)
      // Redirect to the project after a short delay
      setTimeout(() => {
        router.push(`/?projectId=${data.projectId}&tab=schedule`)
      }, 1500)
    } catch {
      setErrorMsg("Network error. Please try again.")
      setAccepting(false)
    }
  }

  const dismiss = () => {
    router.push("/")
  }

  if (loading) {
    return (
      <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4">
        <Loader2 className="size-5 animate-spin text-blue-500" />
        <p className="text-sm text-blue-700">Loading invite details…</p>
      </div>
    )
  }

  if (errorMsg && !info) {
    return (
      <div className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4">
        <div className="flex items-center gap-3">
          <XCircle className="size-5 shrink-0 text-red-500" />
          <p className="text-sm text-red-700">{errorMsg}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={dismiss} className="text-red-600 hover:text-red-700">
          Dismiss
        </Button>
      </div>
    )
  }

  if (done) {
    return (
      <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4">
        <CheckCircle className="size-5 shrink-0 text-green-600" />
        <p className="text-sm text-green-700">
          ✓ You&apos;ve joined <strong>{info?.projectName}</strong>! Redirecting…
        </p>
      </div>
    )
  }

  if (!info) return null

  if (info.status === "accepted") {
    return (
      <div className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
        <div className="flex items-center gap-3">
          <CheckCircle className="size-5 shrink-0 text-green-500" />
          <p className="text-sm text-slate-700">
            You&apos;ve already joined <strong>{info.projectName}</strong>.
          </p>
        </div>
        <Button
          size="sm"
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => router.push(`/?projectId=&tab=schedule`)}
        >
          Open Calendar
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-4 mb-4 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 px-5 py-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Users className="mt-0.5 size-6 shrink-0 text-blue-600" />
          <div>
            <p className="font-semibold text-slate-800">
              You&apos;ve been invited to collaborate!
            </p>
            <p className="mt-0.5 text-sm text-slate-600">
              <strong>{info.inviterName}</strong> invited you to join the{" "}
              <strong>{info.projectName}</strong> content calendar.
            </p>
            {errorMsg && <p className="mt-1 text-sm text-red-600">{errorMsg}</p>}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={dismiss}
            className="text-slate-500 hover:text-slate-700"
          >
            Dismiss
          </Button>
          <Button
            size="sm"
            onClick={accept}
            disabled={accepting}
            className="gap-1.5 bg-blue-600 hover:bg-blue-700"
          >
            {accepting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CheckCircle className="size-3.5" />
            )}
            Accept
          </Button>
        </div>
      </div>
    </div>
  )
}
