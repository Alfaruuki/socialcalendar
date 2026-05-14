import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md bg-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-slate-900">Calendar Login</CardTitle>
          <p className="text-slate-600">Sign in to access your content calendar.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="email">
              Email
            </label>
            <Input id="email" type="email" placeholder="you@company.com" className="h-10" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="password">
              Password
            </label>
            <Input id="password" type="password" placeholder="••••••••" className="h-10" />
            <div className="text-right">
              <Link href="/forgot-password" className="text-sm font-medium text-blue-700 hover:underline">
                Forgot password?
              </Link>
            </div>
          </div>

          <Button asChild className="h-10 w-full bg-blue-700 text-white hover:bg-blue-800">
            <Link href="/?tab=schedule">Sign In</Link>
          </Button>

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
