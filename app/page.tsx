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
import { ScheduleTable } from "../components/schedule-table"
import { SidebarNav } from "@/components/sidebar-nav"
import { WeeklyWorkflow } from "@/components/weekly-workflow"

type TabKey =
  | "guide"
  | "weekly"
  | "schedule"
  | "monthly"
  | "content"
  | "x-updates"
  | "facebook-updates"
  | "instagram-updates"
  | "tiktok-updates"

const tabs: Array<{ label: string; key?: TabKey }> = [
  { label: "How To Use This Template", key: "guide" },
  { label: "Schedule", key: "schedule" },
  { label: "Weekly Workflow", key: "weekly" },
  { label: "Monthly Planning Calendar", key: "monthly" },
  { label: "Content Repository", key: "content" },
  { label: "Facebook Updates", key: "facebook-updates" },
  { label: "Instagram Updates", key: "instagram-updates" },
  { label: "TikTok Updates", key: "tiktok-updates" },
  { label: "X Updates", key: "x-updates" },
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
  message: string
  status: "pending" | "available"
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

const generateWeeklySchedule = (): SchedulePost[] => {
  const posts: SchedulePost[] = []
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

  for (let i = 0; i < 6; i++) {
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
      theme: themes[i],
      message: "",
      status: "pending",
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

const repositoryItems = [
  {
    type: "Whitepaper",
    title: "The Return on Investment of Using Social Automation",
    link: "https://www.hubspot.com",
    snippet: "In 2015, an MIT MAS student, Jue Wang, wrote her masters thesis...",
    image: "TBD",
    expiration: "N/A",
  },
  {
    type: "Whitepaper",
    title: "The Ultimate Social Media Holiday Calendar",
    link: "https://www.hubspot.com",
    snippet: "Free your social media team for quality over quantity",
    image: "TBD",
    expiration: "01/01/2020",
  },
  {
    type: "Whitepaper",
    title: "HubSpot Social Media Ideas Toolkit",
    link: "https://www.hubspot.com",
    snippet: "Spend more time connecting with your audience with...",
    image: "TBD",
    expiration: "N/A",
  },
]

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

type SocialTabKey = Extract<
  TabKey,
  | "x-updates"
  | "facebook-updates"
  | "instagram-updates"
  | "tiktok-updates"
>

const socialTabConfig: Record<
  SocialTabKey,
  {
    label: string
    description: string
    bulletColor: string
    buttonClass: string
    tableHeaderRowClass: string
  }
> = {
  "x-updates": {
    label: "X",
    description: "Track your X posts and performance metrics",
    bulletColor: "bg-black",
    buttonClass: "bg-black text-white hover:bg-zinc-800",
    tableHeaderRowClass: "bg-black hover:bg-black",
  },
  "facebook-updates": {
    label: "Facebook",
    description: "Track your Facebook posts and performance metrics",
    bulletColor: "bg-blue-500",
    buttonClass: "bg-blue-600 text-white hover:bg-blue-700",
    tableHeaderRowClass: "bg-blue-600 hover:bg-blue-600",
  },
  "instagram-updates": {
    label: "Instagram",
    description: "Track your Instagram posts and performance metrics",
    bulletColor: "bg-pink-500",
    buttonClass: "bg-pink-600 text-white hover:bg-pink-700",
    tableHeaderRowClass: "bg-pink-600 hover:bg-pink-600",
  },
  "tiktok-updates": {
    label: "TikTok",
    description: "Track your TikTok posts and performance metrics",
    bulletColor: "bg-black",
    buttonClass: "bg-black text-white hover:bg-zinc-800",
    tableHeaderRowClass: "bg-black hover:bg-black",
  },
}

type PageProps = {
  searchParams: Promise<{ tab?: string }>
}

export default async function Home({ searchParams }: PageProps) {
  const tab = (await searchParams).tab

  const validTabs: TabKey[] = [
    "guide",
    "schedule",
    "weekly",
    "monthly",
    "content",
    "facebook-updates",
    "instagram-updates",
    "tiktok-updates",
    "x-updates",
  ]

  const activeTab: TabKey = (validTabs.includes(tab as TabKey) ? tab : "guide") as TabKey

  const currentSocialTab = ([
    "facebook-updates",
    "instagram-updates",
    "tiktok-updates",
    "x-updates",
  ] as const).includes(activeTab as SocialTabKey)
    ? (activeTab as SocialTabKey)
    : null

  const socialConfig = currentSocialTab
    ? socialTabConfig[currentSocialTab]
    : socialTabConfig["x-updates"]

  return (
    <main className="flex min-h-screen bg-slate-50">
      <SidebarNav tabs={tabs} activeTab={activeTab} />

      <div className="min-w-0 flex-1">
        <header className="bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-5 text-white">
          <div className="mx-auto flex w-full max-w-7xl items-start justify-between gap-4 pl-10 md:pl-0">
            <div>
              <h1 className="text-3xl font-bold">Social Media Content Calendar</h1>
              <p className="mt-1 text-blue-100">
                Plan, organize, and track your content across all platforms
              </p>
            </div>
            <Megaphone className="mt-1 hidden size-8 text-blue-100 sm:block" />
          </div>
        </header>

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
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-5xl font-bold tracking-tight text-slate-900">
                Schedule
              </h2>
              <p className="mt-1 text-2xl text-slate-600">
                Plan and schedule your posts across all social media platforms
              </p>
            </div>

            <Button className="h-11 px-5 text-lg">
              <Plus className="mr-1 size-5" />
              Add Post
            </Button>
          </div>

          <ScheduleTable initialPosts={schedulePosts} />
        </section>
      )}

      {activeTab === "weekly" && (
        <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
          <div>
            <h2 className="text-5xl font-bold tracking-tight text-slate-900">
              Weekly Workflow
            </h2>
            <p className="mt-1 text-2xl text-slate-600">
              Structured execution for Monday planning, weekday tracking, and Friday review.
            </p>
          </div>

          <WeeklyWorkflow />
        </section>
      )}

      {activeTab === "monthly" && (
        <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-5xl font-bold tracking-tight text-slate-900">
                Monthly Planning Calendar
              </h2>
              <p className="mt-1 text-2xl text-slate-600">
                Map out your content strategy month by month
              </p>
            </div>
            <div className="flex items-center gap-6 pr-2 text-slate-700">
              <button className="rounded-full p-1 hover:bg-slate-100" aria-label="Previous month">
                <ChevronLeft className="size-6" />
              </button>
              <p className="text-4xl font-semibold">May 2026</p>
              <button className="rounded-full p-1 hover:bg-slate-100" aria-label="Next month">
                <ChevronRight className="size-6" />
              </button>
            </div>
          </div>

          <Card className="overflow-hidden bg-white p-0">
            <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-700 text-white">
              {["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"].map((day) => (
                <div
                  key={day}
                  className="border-r border-slate-600 px-3 py-2 text-center text-sm font-semibold last:border-r-0 md:text-lg"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {monthCells.map((cell, index) => (
                <div
                  key={`${cell.day}-${index}`}
                  className="relative min-h-[130px] border-r border-b border-slate-200 p-2 last:border-r-0"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-lg font-semibold ${
                        cell.muted ? "text-slate-400" : "text-slate-800"
                      }`}
                    >
                      {cell.day}
                    </span>
                    <span className="text-slate-400">+</span>
                  </div>

                  {cell.events?.length ? (
                    <div className="mt-3 space-y-1">
                      {cell.events.map((event) => (
                        <div
                          key={`${cell.day}-${event.platform}`}
                          className={`rounded px-2 py-1 text-xs font-medium md:text-sm ${event.color}`}
                        >
                          <p className="leading-tight font-semibold">{event.platform}</p>
                          <p className="leading-tight">{event.title}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
            {platformLegend.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-slate-700">
                <span className={`size-4 rounded-sm ${item.color}`} />
                <span className="text-xl">{item.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "content" && (
        <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-5xl font-bold tracking-tight text-slate-900">
                Content Repository
              </h2>
              <p className="mt-1 text-2xl text-slate-600">
                Keep track of all your created content, ebooks, whitepapers, and more
              </p>
            </div>

            <Button className="h-11 px-5 text-lg">
              <Plus className="mr-1 size-5" />
              Add Content
            </Button>
          </div>

          <Card className="overflow-hidden bg-[#fdf4e8] p-0">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-orange-500 hover:bg-orange-500">
                    <TableHead className="h-12 px-4 text-base font-semibold text-white">CONTENT TYPE</TableHead>
                    <TableHead className="h-12 px-4 text-base font-semibold text-white">TITLE</TableHead>
                    <TableHead className="h-12 px-4 text-base font-semibold text-white">LINK</TableHead>
                    <TableHead className="h-12 px-4 text-base font-semibold text-white">INTERESTING SNIPPET</TableHead>
                    <TableHead className="h-12 px-4 text-base font-semibold text-white">IMAGE</TableHead>
                    <TableHead className="h-12 px-4 text-base font-semibold text-white">EXPIRATION</TableHead>
                    <TableHead className="h-12 px-4 text-base font-semibold text-white">ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {repositoryItems.map((item, index) => (
                    <TableRow
                      key={`${item.title}-${index}`}
                      className={index % 2 === 0 ? "bg-[#fdf4e8]" : "bg-[#faedd7]"}
                    >
                      <TableCell className="px-4 py-3">
                        <Input defaultValue={item.type} className="h-10 text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input defaultValue={item.title} className="h-10 min-w-[240px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Input defaultValue={item.link} className="h-10 min-w-[200px] text-3xl" />
                          <ExternalLink className="size-5 text-blue-600" />
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <textarea
                          rows={2}
                          defaultValue={item.snippet}
                          className="w-full min-w-[250px] resize-none rounded-lg border border-input bg-white px-3 py-2 text-3xl text-slate-900 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                        />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input defaultValue={item.image} className="h-10 min-w-[140px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input defaultValue={item.expiration} className="h-10 min-w-[140px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <button className="text-red-500 hover:text-red-600">
                          <Trash2 className="size-4" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-3xl text-blue-900">Content Repository Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-xl text-blue-800">
                <li>• Track all your marketing assets in one centralized location</li>
                <li>• Set expiration dates for time-sensitive content</li>
                <li>• Use interesting snippets to quickly reference key talking points</li>
                <li>• Link directly to content for easy sharing across teams</li>
              </ul>
            </CardContent>
          </Card>
        </section>
      )}

      {currentSocialTab && (
        <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-5xl font-bold tracking-tight text-slate-900">
                <span className={`inline-block size-4 rounded-sm ${socialConfig.bulletColor}`} />
                {socialConfig.label} Updates
              </h2>
              <p className="mt-1 text-2xl text-slate-600">
                {socialConfig.description}
              </p>
            </div>

            <Button className={`h-11 px-5 text-lg ${socialConfig.buttonClass}`}>
              <Plus className="mr-1 size-5" />
              Add Post
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {xMetrics.map(({ title, value, sub, icon: Icon, accent }) => (
              <Card key={title} className="bg-white">
                <CardHeader className="gap-2">
                  <CardTitle className="flex items-center gap-2 text-4xl text-slate-700">
                    <Icon className={`size-5 ${accent}`} />
                    {title}
                  </CardTitle>
                  <p className="text-6xl font-bold text-slate-900">{value}</p>
                  {sub ? <p className="text-xl text-slate-500">{sub}</p> : null}
                </CardHeader>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-4xl text-slate-800">Performance Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[220px] rounded-lg border border-slate-200 p-4">
                  <div className="relative h-full w-full">
                    <div className="absolute inset-0 grid grid-rows-4 gap-0">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="border-b border-dashed border-slate-300" />
                      ))}
                    </div>
                    <svg viewBox="0 0 400 180" className="relative h-full w-full">
                      <polyline
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="3"
                        points="20,150 200,145 380,152"
                      />
                      <circle cx="20" cy="150" r="4" fill="#ffffff" stroke="#6366f1" strokeWidth="2" />
                      <circle cx="200" cy="145" r="4" fill="#ffffff" stroke="#6366f1" strokeWidth="2" />
                      <circle cx="380" cy="152" r="4" fill="#ffffff" stroke="#6366f1" strokeWidth="2" />
                    </svg>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-center gap-6 text-xl">
                  <span className="text-blue-500">engagement</span>
                  <span className="text-emerald-500">reach</span>
                  <span className="text-violet-500">clicks</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-4xl text-slate-800">Interaction Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-[220px] items-end justify-around rounded-lg border border-slate-200 px-8 pb-6">
                  {[190, 245, 132].map((height, index) => (
                    <div key={height} className="flex flex-col items-center gap-2">
                      <div className="w-16 rounded-t bg-emerald-500" style={{ height }} />
                      <p className="text-sm text-slate-500">
                        {["2026-05-10", "2026-05-08", "2026-05-05"][index]}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-center gap-4 text-xl">
                  <span className="text-red-500">likes</span>
                  <span className="text-orange-500">comments</span>
                  <span className="text-emerald-500">shares</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden bg-white p-0">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className={socialConfig.tableHeaderRowClass}>
                    {["DATE", "CONTENT", "LINK", "ENGAGEMENT", "REACH", "CLICKS", "LIKES", "COMMENTS", "SHARES", "ACTIONS"].map(
                      (header) => (
                        <TableHead key={header} className="h-12 px-4 text-base font-semibold text-white">
                          {header}
                        </TableHead>
                      )
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {xPostRows.map((row, index) => (
                    <TableRow
                      key={`${row.date}-${index}`}
                      className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}
                    >
                      <TableCell className="px-4 py-3">
                        <Input defaultValue={row.date} className="h-10 text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <textarea
                          rows={2}
                          defaultValue={row.content}
                          className="w-full min-w-[260px] resize-none rounded-lg border border-input bg-white px-3 py-2 text-3xl text-slate-900 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                        />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input defaultValue={row.link} className="h-10 min-w-[220px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input type="number" defaultValue={row.engagement} className="h-10 min-w-[90px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input type="number" defaultValue={row.reach} className="h-10 min-w-[90px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input type="number" defaultValue={row.clicks} className="h-10 min-w-[90px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input type="number" defaultValue={row.likes} className="h-10 min-w-[90px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input type="number" defaultValue={row.comments} className="h-10 min-w-[90px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Input type="number" defaultValue={row.shares} className="h-10 min-w-[90px] text-3xl" />
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <button className="text-red-500 hover:text-red-600">
                          <Trash2 className="size-4" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-3xl text-blue-900">Example Posts Included</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl text-blue-800">
                We&apos;ve included 3 example posts to help guide your {socialConfig.label} content strategy.
                Track metrics like engagement, reach, and clicks to understand what resonates.
              </p>
            </CardContent>
          </Card>
        </section>
      )}
      </div>
    </main>
  )
}