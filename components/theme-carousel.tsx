"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { backendFetch } from "@/lib/backend-url"

type ThemePlan = {
  id: string
  day: string
  name: string
  subtitle: string
  emotion: string
  what: string
  emotion_text: string
  message: string
  content_examples: string[]
  caption_style: string
}

type ProjectCalendar = {
  id: number
  projectName: string
  brandMessage: string
  themePlans: ThemePlan[]
}

type ThemeCarouselProps = {
  currentProjectId?: string | null
  selectedTheme?: string | null
}

const HOUSERITE_PROJECT_NAME = "Houserite"

export function ThemeCarousel({ currentProjectId = null, selectedTheme = null }: ThemeCarouselProps) {
  const [project, setProject] = useState<ProjectCalendar | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)

  const goPrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : prev))
  }

  const goNext = (total: number) => {
    setCurrentIndex((prev) => (prev < total - 1 ? prev + 1 : prev))
  }

  useEffect(() => {
    const loadProject = async () => {
      setIsLoading(true)

      try {
        if (currentProjectId) {
          const response = await backendFetch(`/api/project-calendars/${currentProjectId}`)
          const data = (await response.json()) as { project?: ProjectCalendar }

          if (response.ok && data.project) {
            setProject(data.project)
            return
          }
        }

        const response = await backendFetch("/api/project-calendars")
        const data = (await response.json()) as { items?: ProjectCalendar[] }

        if (response.ok && Array.isArray(data.items) && data.items.length > 0) {
          const houseriteProject =
            data.items.find((item) => item.projectName.toLowerCase() === HOUSERITE_PROJECT_NAME.toLowerCase()) ??
            data.items[0]

          setProject(houseriteProject)
        }
      } catch {
        setProject(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadProject()
  }, [currentProjectId])

  const themePlans = useMemo(() => project?.themePlans ?? [], [project])
  const activeTheme = themePlans[currentIndex]

  useEffect(() => {
    setCurrentIndex(0)
  }, [project?.id])

  useEffect(() => {
    if (!themePlans.length) return

    const normalizedSelectedTheme = selectedTheme?.trim().toLowerCase()
    if (normalizedSelectedTheme) {
      const byName = themePlans.findIndex(
        (theme) => theme.name.trim().toLowerCase() === normalizedSelectedTheme
      )

      if (byName >= 0) {
        setCurrentIndex(byName)
        return
      }
    }

    if (typeof window !== "undefined" && window.location.hash) {
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, "")).toLowerCase()
      const byId = themePlans.findIndex((theme) => theme.id.toLowerCase() === hash)
      if (byId >= 0) {
        setCurrentIndex(byId)
      }
    }
  }, [selectedTheme, themePlans])

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold tracking-tight text-slate-900">
            {project ? `${project.projectName} Themes` : "Themes"}
          </h2>
          <p className="mt-2 max-w-3xl text-lg text-slate-600">
            {project
              ? "View one day at a time and use arrows to move through the weekly theme set."
              : "Load a saved project to see the daily theme carousel."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-2 text-sm font-medium text-slate-600">
            {themePlans.length > 0 ? `${currentIndex + 1} / ${themePlans.length}` : "0 / 0"}
          </span>
          <Button
            type="button"
            variant="outline"
            className="h-10 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            onClick={goPrevious}
            disabled={themePlans.length === 0 || currentIndex === 0}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            onClick={() => goNext(themePlans.length)}
            disabled={themePlans.length === 0 || currentIndex === themePlans.length - 1}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Card className="bg-white">
          <CardContent className="flex items-center gap-3 p-6 text-slate-600">
            <Loader2 className="size-5 animate-spin text-blue-600" />
            Loading project themes...
          </CardContent>
        </Card>
      ) : activeTheme ? (
        <Card className="overflow-hidden bg-white">
          <CardHeader className="bg-slate-50 pb-3">
            <div className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700 w-fit">
              {activeTheme.day}
            </div>
            <CardTitle className="mt-3 text-2xl text-slate-900">{activeTheme.name}</CardTitle>
            <CardDescription className="text-base text-slate-700">{activeTheme.subtitle}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">What It Represents</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{activeTheme.what}</p>
            </div>

            <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Core Emotion</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{activeTheme.emotion_text}</p>
            </div>

            <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">Brand Message</p>
              <p className="mt-2 text-sm italic leading-relaxed text-indigo-700">{activeTheme.message}</p>
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-700">Core Examples</p>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {activeTheme.content_examples.slice(0, 3).map((example) => (
                  <li key={example} className="flex gap-2">
                    <span className="mt-1 size-2 rounded-full bg-blue-600" />
                    <span>{example}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                Expected Caption Style
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{activeTheme.caption_style}</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-white">
          <CardContent className="p-6 text-slate-600">
            No project themes found. Create the Houserite project calendar first.
          </CardContent>
        </Card>
      )}

      {project ? (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-2xl">Quick Reference Guide</CardTitle>
            <CardDescription>
              {project.projectName} — {project.brandMessage}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-4 py-3 font-semibold text-slate-900">Day</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Pillar</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Purpose</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Emotion</th>
                  </tr>
                </thead>
                <tbody>
                  {themePlans.map((theme) => (
                    <tr key={theme.id} className="border-b border-slate-200 hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{theme.day}</td>
                      <td className="px-4 py-3 font-medium text-blue-600">{theme.name}</td>
                      <td className="px-4 py-3 text-slate-700">{theme.subtitle}</td>
                      <td className="px-4 py-3 text-slate-700">{theme.emotion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </section>
  )
}
