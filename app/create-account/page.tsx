"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { saveAuthSession } from "@/lib/auth-client"
import { backendFetch } from "@/lib/backend-url"

export default function CreateAccountPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"details" | "verify">("details")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleRegister = async (evt?: FormEvent) => {
    evt?.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const response = await backendFetch("/api/auth/register-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(data.error || "Unable to create account")
        return
      }

      setStep("verify")
    } catch {
      setError("Unable to connect to the server")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerify = async (evt?: FormEvent) => {
    evt?.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const response = await backendFetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          code,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(data.error || "Unable to verify code")
        return
      }

      saveAuthSession(data.token, data.user)

      // Auto-open the Houserite project if it exists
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
      setIsSubmitting(false)
    }
  }


  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md bg-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-slate-900">Create Account</CardTitle>
          <p className="text-slate-600">Set up your calendar account to start planning content.</p>
        </CardHeader>

        <CardContent className="space-y-4">
          {step === "details" ? (
            <form className="space-y-4" onSubmit={handleRegister}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="full-name">
                  Full Name
                </label>
                <Input
                  id="full-name"
                  type="text"
                  placeholder="Your full name"
                  className="h-10"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </div>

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
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleVerify}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="code">
                  Verification Code
                </label>
                <p className="text-sm text-slate-600">
                  A code has been sent to <strong>{email}</strong>
                </p>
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
                    onClick={handleRegister}
                    disabled={isSubmitting}
                  >
                    Resend code
                  </button>
                </div>
              </div>

              {error ? <p className="text-sm text-red-600">{error}</p> : null}

              <Button
                type="submit"
                className="h-10 w-full bg-blue-700 text-white hover:bg-blue-800"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Verifying..." : "Verify and Complete Setup"}
              </Button>
            </form>
          )}

          <p className="text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-blue-700 hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  )
}

