import {
  CalendarDays,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ExternalLink,
  FolderOpen,
  Heart,
  Megaphone,
  MousePointerClick,
  Network,
  NotepadText,
  Plus,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react"
import Link from "next/link"
import { cookies } from "next/headers"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardContent,
  CardDescription,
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
import { Input } from "@/components/ui/input"
import { ExecutionTracker } from "../components/execution-tracker"
import { ScheduleTable } from "../components/schedule-table"
import { SidebarNav } from "@/components/sidebar-nav"
import { ThemeCarousel } from "@/components/theme-carousel"
import { MonthlyCalendar } from "@/components/monthly-calendar"
import { ContentRepository } from "@/components/content-repository"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { AuthHeaderAction } from "@/components/auth-header-action"
import { InviteDialog } from "@/components/invite-dialog"
import { AcceptInviteBanner } from "@/components/accept-invite-banner"

type TabKey =
  | "guide"
  | "analytics"
  | "schedule"
  | "monthly"
  | "themes"
  | "content"

const tabs: Array<{ label: string; key?: TabKey }> = [
  { label: "How To Use This Template", key: "guide" },
  { label: "Analytics Dashboard", key: "analytics" },
  { label: "Themes", key: "themes" },
  { label: "Schedule", key: "schedule" },
  { label: "Monthly Planning Calendar", key: "monthly" },
  { label: "Content Repository", key: "content" },
]

const featureCards = [
  {
    title: "Schedule Tab",
    description:
      "Plan all of your posts across every social media platform in one centralized view.",
    points: [
      "Add account names, dates, and messages",
      "Include links and campaign tags",
      "Track post status (draft, scheduled, published)",
      "View summary statistics",
    ],
    icon: NotepadText,
    iconStyles: "bg-blue-100 text-blue-600",
  },
  {
    title: "Monthly Planning Calendar",
    description:
      "Map out your planned content on a month-by-month basis with a visual calendar view.",
    points: [
      "See all posts in a calendar grid",
      "Color-coded by platform",
      "Navigate between months",
      "Add multiple posts per day",
    ],
    icon: CalendarDays,
    iconStyles: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "Content Repository",
    description:
      "Keep track of all your created content such as ebooks, whitepapers, and other marketing assets.",
    points: [
      "Store content type, title, and links",
      "Add interesting snippets for quick reference",
      "Track expiration dates",
      "Organize images and assets",
    ],
    icon: FolderOpen,
    iconStyles: "bg-orange-100 text-orange-600",
  },
  {
    title: "Platform Tabs",
    description:
      "Each social media platform has its own tab with example posts and performance tracking.",
    points: [
      "3 example posts per platform",
      "Track engagement, reach, and clicks",
      "Monitor likes, comments, and shares",
      "View performance charts",
    ],
    icon: Network,
    iconStyles: "bg-violet-100 text-violet-600",
  },
]

const scheduleRows = [
  {
    date: "Mon, May 18",
    platform: "LinkedIn",
    topic: "2026 Market Outlook",
    status: "Scheduled",
  },
  {
    date: "Tue, May 19",
    platform: "Instagram",
    topic: "Behind-the-scenes reel",
    status: "Draft",
  },
  {
    date: "Wed, May 20",
    platform: "X",
    topic: "Industry quick tips thread",
    status: "Scheduled",
  },
  {
    date: "Thu, May 21",
    platform: "Facebook",
    topic: "Customer success spotlight",
    status: "Published",
  },
]

const performanceMetrics = [
  { label: "Engagement", value: "4.2K", subtitle: "Total interactions" },
  { label: "Reach", value: "58K", subtitle: "People who saw it" },
  { label: "Clicks", value: "2.1K", subtitle: "Link clicks" },
  { label: "Interactions", value: "1.3K", subtitle: "Likes, comments, shares" },
]

type SchedulePost = {
  day: string
  date: string
  theme: string
  format: string
  message: string
  status: "pending" | "available"
  hookChecked: boolean
  valueChecked: boolean
  ctaChecked: boolean
  formatFitChecked: boolean
}

// Get Monday of current week
const getMonday = () => {
  const now = new Date(2026, 4, 14) // May 14, 2026
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(now.getFullYear(), now.getMonth(), diff)
}

const mondayDate = getMonday()
const themes = [
  "Expose & Protect",
  "Money Math",
  "The Direct Link",
  "Victory Stories",
  "Engagement",
  "Lifestyle/Aspiration",
]
const formats = [
  "Reel (60-90s script)",
  "Carousel (5-8 slides)",
  "Single Image + Caption",
  "Screenshot/Story",
  "Poll/Interactive",
  "Image/Reel",
]

const generateWeeklySchedule = (): SchedulePost[] => {
  const posts: SchedulePost[] = []
  const dayNames = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Monday",
    "Tuesday",
  ]

  for (let i = 0; i < 14; i++) {
    const currentDate = new Date(mondayDate)
    currentDate.setDate(currentDate.getDate() + i)
    
    // Format date as "11th May, 2026"
    const day = currentDate.getDate()
    const suffix = day === 1 || day === 21 || day === 31 ? "st" : day === 2 || day === 22 ? "nd" : day === 3 || day === 23 ? "rd" : "th"
    const month = currentDate.toLocaleDateString("en-US", { month: "long" })
    const year = currentDate.getFullYear()
    const dateString = `${day}${suffix} ${month}, ${year}`

    posts.push({
      day: dayNames[i],
      date: dateString,
      theme: themes[i % themes.length],
      format: formats[i % formats.length],
      message: "",
      status: "pending",
      hookChecked: false,
      valueChecked: false,
      ctaChecked: false,
      formatFitChecked: false,
    })
  }

  return posts
}

const schedulePosts: SchedulePost[] = generateWeeklySchedule()

type CalendarEvent = {
  platform: string
  title: string
  color: string
}

const monthCells: Array<{
  day: number
  muted?: boolean
  events?: CalendarEvent[]
}> = [
  { day: 26, muted: true },
  { day: 27, muted: true },
  { day: 28, muted: true },
  { day: 29, muted: true },
  { day: 30, muted: true },
  { day: 1 },
  { day: 2 },
  { day: 3 },
  { day: 4 },
  { day: 5 },
  { day: 6 },
  { day: 7 },
  { day: 8 },
  { day: 9 },
  { day: 10 },
  { day: 11 },
  { day: 12 },
  { day: 13 },
  {
    day: 14,
    events: [
      {
        platform: "X",
        title: "Product launch announcement",
        color: "bg-black text-white",
      },
      {
        platform: "Instagram",
        title: "Behind the scenes video",
        color: "bg-pink-500 text-white",
      },
    ],
  },
  { day: 15 },
  { day: 16 },
  { day: 17 },
  { day: 18 },
  { day: 19 },
  {
    day: 20,
    events: [
      {
        platform: "LinkedIn",
        title: "Industry insights article",
        color: "bg-blue-700 text-white",
      },
    ],
  },
  { day: 21 },
  {
    day: 22,
    events: [
      {
        platform: "Facebook",
        title: "Community spotlight",
        color: "bg-blue-500 text-white",
      },
    ],
  },
  { day: 23 },
  { day: 24 },
  { day: 25 },
  { day: 26 },
  { day: 27 },
  { day: 28 },
  { day: 29 },
  { day: 30 },
  { day: 31 },
  { day: 1, muted: true },
  { day: 2, muted: true },
  { day: 3, muted: true },
  { day: 4, muted: true },
  { day: 5, muted: true },
  { day: 6, muted: true },
]

const platformLegend = [
  { name: "X", color: "bg-black" },
  { name: "Facebook", color: "bg-blue-500" },
  { name: "LinkedIn", color: "bg-blue-700" },
  { name: "Instagram", color: "bg-pink-500" },
  { name: "TikTok", color: "bg-black" },
  { name: "Snapchat", color: "bg-yellow-400" },
  { name: "YouTube", color: "bg-red-600" },
]

const repositoryItems: Array<{
  type: string
  title: string
  link: string
  snippet: string
  image: string
  expiration: string
}> = []

const xMetrics = [
  { title: "Total Engagement", value: "735", sub: "Avg: 245", icon: TrendingUp, accent: "text-blue-500" },
  { title: "Total Reach", value: "10,100", sub: "", icon: Users, accent: "text-emerald-500" },
  { title: "Total Clicks", value: "457", sub: "", icon: MousePointerClick, accent: "text-violet-500" },
  { title: "Posts Published", value: "3", sub: "", icon: Heart, accent: "text-rose-500" },
]

const xPostRows = [
  {
    date: "10/05/2026",
    content: "Exciting product launch! Check out our latest features that will...",
    link: "https://example.com/product",
    engagement: 245,
    reach: 3200,
    clicks: 156,
    likes: 189,
    comments: 34,
    shares: 22,
  },
  {
    date: "08/05/2026",
    content: "Join us for our upcoming webinar on industry trends and insights...",
    link: "https://example.com/webinar",
    engagement: 312,
    reach: 4100,
    clicks: 203,
    likes: 245,
    comments: 45,
    shares: 22,
  },
  {
    date: "05/05/2026",
    content: "Customer spotlight: How @CustomerName achieved 3x growth in 60 days",
    link: "https://example.com/case-study",
    engagement: 178,
    reach: 2800,
    clicks: 98,
    likes: 134,
    comments: 28,
    shares: 16,
  },
]

type PageProps = {
  searchParams: Promise<{ tab?: string; projectId?: string; theme?: string; invite?: string }>
}

export default async function Home({ searchParams }: PageProps) {
  const cookieStore = await cookies()
  const isAuthenticated = Boolean(cookieStore.get("smcc_auth_token")?.value)
  const { tab, projectId, theme, invite } = await searchParams

  const validTabs: TabKey[] = isAuthenticated
    ? ["guide", "analytics", "schedule", "themes", "monthly", "content"]
    : ["guide"]

  const activeTab: TabKey = (validTabs.includes(tab as TabKey) ? tab : "guide") as TabKey
  const sidebarTabs = isAuthenticated ? tabs : tabs.filter((tabItem) => tabItem.key === "guide")

  return (
    <main className="flex min-h-screen bg-slate-50">
      <SidebarNav tabs={sidebarTabs} activeTab={activeTab} currentProjectId={projectId ?? null} />

      <div className="min-w-0 flex-1">
        <header className="bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-5 text-white">
          <div className="mx-auto flex w-full max-w-7xl items-start justify-between gap-4 pl-10 md:pl-0">
            <div>
              <h1 className="text-3xl font-bold">Social Media Content Calendar</h1>
              <p className="mt-1 text-blue-100">
                Plan, organize, and track your content across all platforms
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <InviteDialog projectId={projectId ?? null} />
                  <AuthHeaderAction />
                </>
              ) : (
                <Button asChild className="h-10 bg-white text-blue-700 hover:bg-blue-50">
                  <Link href="/login">LOGIN</Link>
                </Button>
              )}
              <Megaphone className="mt-1 hidden size-8 text-blue-100 sm:block" />
            </div>
          </div>
        </header>

      {invite && isAuthenticated && (
        <AcceptInviteBanner token={invite} />
      )}

      {activeTab === "guide" && (
        <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <div>
          <h2 className="text-4xl font-bold tracking-tight text-slate-900">
            Social Media Content Calendar Template
          </h2>
          <p className="mt-2 text-lg text-slate-600">
            Plan, organize, and track your social media content across all
            platforms in one place
          </p>
          {!isAuthenticated ? (
            <p className="mt-3 text-sm font-medium text-blue-700">
              Please <Link href="/login" className="underline">log in</Link> to access all tabs.
            </p>
          ) : null}
        </div>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <CircleCheck className="size-5 text-blue-600" />
              Getting Started
            </CardTitle>
            <CardDescription className="text-base text-slate-700">
              This template helps you manage content across X (Twitter),
              Facebook, LinkedIn, Instagram, TikTok, and custom
              channels your brand uses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-blue-200 bg-white p-4">
              <h3 className="mb-2 text-lg font-semibold text-slate-900">
                Quick Tips:
              </h3>
              <ul className="space-y-1 text-slate-600">
                <li>• Start by planning your content in the Schedule tab</li>
                <li>• Use the Content Repository to track marketing assets</li>
                <li>• Monitor performance in each platform-specific tab</li>
                <li>• Review sample posts for inspiration and best practices</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5 md:grid-cols-2">
          {featureCards.map(({ title, description, points, icon: Icon, iconStyles }) => (
            <Card key={title} className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl text-slate-900">
                  <span className={`rounded-xl p-2 ${iconStyles}`}>
                    <Icon className="size-5" />
                  </span>
                  {title}
                </CardTitle>
                <CardDescription className="text-base text-slate-600">
                  {description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-slate-600">
                  {points.map((point) => (
                    <li key={point}>• {point}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-2xl text-slate-900">This Week&apos;s Schedule</CardTitle>
              <CardDescription>
                Keep your publishing timeline visible and aligned.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Platform</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scheduleRows.map((row) => (
                    <TableRow key={`${row.date}-${row.platform}`}>
                      <TableCell>{row.date}</TableCell>
                      <TableCell>{row.platform}</TableCell>
                      <TableCell>{row.topic}</TableCell>
                      <TableCell className="font-medium text-slate-700">
                        {row.status}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-2xl text-slate-900">Monthly Planning</CardTitle>
              <CardDescription>
                Use the calendar to map campaign themes and post cadence.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar captionLayout="dropdown" className="rounded-lg border" />
            </CardContent>
          </Card>
        </div>

        <Card className="border-violet-200 bg-violet-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl text-slate-900">
              <ChartNoAxesColumn className="size-6 text-violet-600" />
              Tracking Performance
            </CardTitle>
            <CardDescription className="text-base text-slate-700">
              Once your posts are published, use platform tabs to monitor key
              metrics.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {performanceMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-violet-200 bg-white p-3"
                >
                  <p className="text-lg font-semibold text-slate-900">{metric.label}</p>
                  <p className="text-2xl font-bold text-violet-700">{metric.value}</p>
                  <p className="text-sm text-slate-500">{metric.subtitle}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="text-3xl text-slate-900">Best Practices</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2 text-lg text-slate-700">
              <li>
                <span className="font-semibold">1. Plan ahead:</span> Use Monthly
                Planning to map out content 2-4 weeks in advance.
              </li>
              <li>
                <span className="font-semibold">2. Be consistent:</span> Schedule
                regular posting times for each platform.
              </li>
              <li>
                <span className="font-semibold">3. Track everything:</span> Record
                metrics for every post to identify what works.
              </li>
              <li>
                <span className="font-semibold">4. Repurpose content:</span> Reuse
                assets from your repository across channels.
              </li>
              <li>
                <span className="font-semibold">5. Learn from examples:</span>
                Review sample posts in each platform tab for style guidance.
              </li>
            </ol>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50">
          <CardHeader>
            <CardTitle className="text-3xl text-emerald-900">Weekly Operating Cadence</CardTitle>
            <CardDescription className="text-base text-emerald-800">
              Follow this routine every week to keep your content calendar useful and up to date.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-lg text-emerald-900">
              <div className="rounded-lg border border-emerald-200 bg-white p-4">
                <p className="font-semibold">Monday — Fill Schedule + Monthly</p>
                <ul className="mt-2 list-disc space-y-1 pl-6 text-emerald-800">
                  <li>Add this week&apos;s posts in the Schedule tab.</li>
                  <li>Map those posts into the Monthly Planning Calendar.</li>
                  <li>Confirm platform mix and posting dates are balanced.</li>
                </ul>
              </div>

              <div className="rounded-lg border border-emerald-200 bg-white p-4">
                <p className="font-semibold">During Week — Update Platform Metrics</p>
                <ul className="mt-2 list-disc space-y-1 pl-6 text-emerald-800">
                  <li>After each post goes live, update platform metrics.</li>
                  <li>Track engagement, reach, clicks, likes, comments, and shares.</li>
                  <li>Flag standout posts for repurposing.</li>
                </ul>
              </div>

              <div className="rounded-lg border border-emerald-200 bg-white p-4">
                <p className="font-semibold">Friday — Review and Prepare Next Week</p>
                <ul className="mt-2 list-disc space-y-1 pl-6 text-emerald-800">
                  <li>Review performance tabs and identify top winners.</li>
                  <li>Extract successful topics, hooks, and formats.</li>
                  <li>Draft next week&apos;s Schedule using those insights.</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
        </section>
      )}

      {activeTab === "schedule" && (
        <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
          <div>
            <h2 className="text-5xl font-bold tracking-tight text-slate-900">
              Week Execution Tracker
            </h2>
            <p className="mt-1 text-2xl text-slate-700">
              Track Monday planning, weekday execution, and Friday review before scheduling posts.
            </p>
          </div>

          <ExecutionTracker />

          <ScheduleTable
            initialPosts={schedulePosts}
            weekStartDateISO={mondayDate.toISOString()}
            projectId={projectId ?? null}
          />
        </section>
      )}

      {activeTab === "analytics" && (
        <AnalyticsDashboard projectId={projectId ?? null} />
      )}

      {activeTab === "themes" && (
        <ThemeCarousel currentProjectId={projectId ?? null} selectedTheme={theme ?? null} />
      )}

      {activeTab === "monthly" && (
        <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
          <MonthlyCalendar projectId={projectId ?? null} />
        </section>
      )}

      {activeTab === "content" && (
        <ContentRepository initialItems={repositoryItems} projectId={projectId ?? null} />
      )}
      </div>
    </main>
  )
}