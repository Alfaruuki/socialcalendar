import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md bg-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-slate-900">Forgot Password</CardTitle>
          <p className="text-slate-600">
            Enter your email and we’ll send you a password reset link.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="email">
              Email
            </label>
            <Input id="email" type="email" placeholder="you@company.com" className="h-10" />
          </div>

          <Button asChild className="h-10 w-full bg-blue-700 text-white hover:bg-blue-800">
            <Link href="/login">Send Reset Link</Link>
          </Button>

          <p className="text-center text-sm text-slate-500">
            Back to{" "}
            <Link href="/login" className="font-medium text-blue-700 hover:underline">
              sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
