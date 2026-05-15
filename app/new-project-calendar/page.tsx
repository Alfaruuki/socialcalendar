"use client"

import { FormEvent, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { backendFetch } from "@/lib/backend-url"

type ThemePlan = {
  day: string
  theme: string
  represents: string
  coreExample: string
  captionStyle: string
}

const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const createDefaultPlans = (): ThemePlan[] =>
  dayNames.map((day) => ({
    day,
    theme: "",
    represents: "",
    coreExample: "",
    captionStyle: "",
  }))

export default function NewProjectCalendarPage() {
  const router = useRouter()
  const [projectName, setProjectName] = useState("")
  const [brandMessage, setBrandMessage] = useState("")
  const [themes, setThemes] = useState<ThemePlan[]>(() => createDefaultPlans())
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const updateTheme = (index: number, field: keyof ThemePlan, value: string) => {
    setThemes((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const hasAnyContent = useMemo(
    () => Boolean(projectName.trim() || brandMessage.trim() || themes.some((item) => item.theme.trim())),
    [projectName, brandMessage, themes]
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSaving(true)

    void (async () => {
      try {
        const response = await backendFetch("/api/project-calendars", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            projectName,
            brandMessage,
            themePlans: themes,
          }),
        })

        const data = await response.json().catch(() => ({}))

        if (!response.ok) {
          setError(data.error || "Unable to create project calendar")
          return
        }

        router.push(`/?tab=schedule&projectId=${data.project.id}`)
      } catch {
        setError("Unable to connect to the server")
      } finally {
        setIsSaving(false)
      }
    })()
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <form className="mx-auto w-full max-w-6xl space-y-6" onSubmit={handleSubmit}>
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">New Project Calendar</h1>
          <p className="mt-2 text-lg text-slate-600">
            Define the themes, what each day represents, brand message, core examples, and caption style for a new assignment.
          </p>
        </div>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-2xl text-slate-900">Project Overview</CardTitle>
            <CardDescription>
              Fill this in once, then open the schedule to use these daily theme definitions as your starting calendar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="project-name">
                  Project Name
                </label>
                <Input
                  id="project-name"
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                  placeholder="Example: Spring Launch Campaign"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="brand-message">
                  Brand Message
                </label>
                <Input
                  id="brand-message"
                  value={brandMessage}
                  onChange={(event) => setBrandMessage(event.target.value)}
                  placeholder="Example: Show expertise, build trust, drive action"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {themes.map((plan, index) => (
            <Card key={plan.day} className="bg-white">
              <CardHeader>
                <CardTitle className="text-xl text-slate-900">{plan.day}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor={`theme-${index}`}>
                    Theme
                  </label>
                  <Input
                    id={`theme-${index}`}
                    value={plan.theme}
                    onChange={(event) => updateTheme(index, "theme", event.target.value)}
                    placeholder="Example: Expose & Protect"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor={`represents-${index}`}>
                    What it represents
                  </label>
                  <Textarea
                    id={`represents-${index}`}
                    value={plan.represents}
                    onChange={(event) => updateTheme(index, "represents", event.target.value)}
                    placeholder="What should this day communicate to the audience?"
                    className="min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor={`example-${index}`}>
                    Core examples
                  </label>
                  <Textarea
                    id={`example-${index}`}
                    value={plan.coreExample}
                    onChange={(event) => updateTheme(index, "coreExample", event.target.value)}
                    placeholder="Core examples, hooks, or post ideas"
                    className="min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor={`caption-${index}`}>
                    Expected caption style
                  </label>
                  <Textarea
                    id={`caption-${index}`}
                    value={plan.captionStyle}
                    onChange={(event) => updateTheme(index, "captionStyle", event.target.value)}
                    placeholder="Example: short, punchy, educational, CTA-driven"
                    className="min-h-24"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
            <p className="text-slate-700">
              {hasAnyContent
                ? "Your project calendar is ready to be created."
                : "Complete the fields above to define your new project calendar."}
            </p>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <Button type="submit" className="bg-blue-700 text-white hover:bg-blue-800" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save and Open Calendar"}
            </Button>
          </CardContent>
        </Card>
      </form>
    </main>
  )
}