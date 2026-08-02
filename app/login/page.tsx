"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { saveAuthSession } from "@/lib/auth-client"
import { backendFetch } from "@/lib/backend-url"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"email" | "code">("email")
  const [error, setError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)

  const sendCode = async (evt?: FormEvent) => {
    evt?.preventDefault()
    setError(null)
    setIsSending(true)

    try {
      const res = await backendFetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || "Unable to send code")
        return
      }

      setStep("code")
    } catch (err) {
      setError("Unable to connect to server")
    } finally {
      setIsSending(false)
    }
  }

  const verifyCode = async (evt?: FormEvent) => {
    evt?.preventDefault()
    setError(null)
    setIsVerifying(true)

    try {
      const res = await backendFetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || "Unable to verify code")
        return
      }

      saveAuthSession(data.token, data.user)

      try {
        const projectsRes = await backendFetch("/api/project-calendars")
        const projectsData = await projectsRes.json().catch(() => ({}))
        const items = Array.isArray(projectsData.items) ? projectsData.items : []
        const houserite = items.find(
          (p: { id: number; projectName: string }) =>
            p.projectName?.toLowerCase() === "houserite"
        )
        if (houserite) {
          router.push(`/?tab=schedule&projectId=${houserite.id}`)
          return
        }
      } catch {}

      router.push("/?tab=schedule")
    } catch {
      setError("Unable to connect to the server")
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md bg-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-slate-900">Calendar Login</CardTitle>
          <p className="text-slate-600">Sign in with a one-time code sent to your email.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === "email" ? (
            <form className="space-y-4" onSubmit={sendCode}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="email">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  className="h-10"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              {error ? <p className="text-sm text-red-600">{error}</p> : null}

              <Button
                type="submit"
                className="h-10 w-full bg-blue-700 text-white hover:bg-blue-800"
                disabled={isSending}
              >
                {isSending ? "Sending code..." : "Send sign-in code"}
              </Button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={verifyCode}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="code">
                  Verification Code
                </label>
                <Input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  placeholder="123456"
                  className="h-10"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  required
                />
                <div className="text-right">
                  <button
                    type="button"
                    className="text-sm font-medium text-blue-700 hover:underline"
                    onClick={sendCode}
                    disabled={isSending}
                  >
                    Resend code
                  </button>
                </div>
              </div>

              {error ? <p className="text-sm text-red-600">{error}</p> : null}

              <Button
                type="submit"
                className="h-10 w-full bg-blue-700 text-white hover:bg-blue-800"
                disabled={isVerifying}
              >
                {isVerifying ? "Verifying..." : "Verify and Sign In"}
              </Button>
            </form>
          )}

          <Button
            asChild
            variant="outline"
            className="h-10 w-full border-blue-200 text-blue-700 hover:bg-blue-50"
          >
            <Link href="/create-account">Create Account</Link>
          </Button>

          <p className="text-center text-sm text-slate-500">
            Return to <Link href="/" className="font-medium text-blue-700 hover:underline">calendar home</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
