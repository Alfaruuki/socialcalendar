"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type ChecklistItem = {
  id: string
  text: string
}

type WeeklyBlock = {
  title: string
  subtitle: string
  tabLink: string
  items: ChecklistItem[]
}

type ContentDayPlan = {
  day: string
  pillar: string
  format: string
  topic: string
  hook: string
  captionBody: string
  visualDescription: string
}

const weeklyBlocks: WeeklyBlock[] = [
  {
    title: "Monday — Planning",
    subtitle: "Fill Schedule + Monthly Planning Calendar",
    tabLink: "/?tab=schedule",
    items: [
      { id: "monday-schedule", text: "Add this week’s posts in Schedule" },
      { id: "monday-monthly", text: "Map posts in Monthly Planning Calendar" },
      { id: "monday-balance", text: "Balance platform mix and publish dates" },
    ],
  },
  {
    title: "During Week — Tracking",
    subtitle: "Update metrics after posts go live",
    tabLink: "/?tab=facebook-updates",
    items: [
      { id: "week-fb", text: "Update Facebook post metrics" },
      { id: "week-ig", text: "Update Instagram post metrics" },
      { id: "week-tt", text: "Update TikTok post metrics" },
      { id: "week-x", text: "Update X post metrics" },
    ],
  },
  {
    title: "Friday — Review",
    subtitle: "Extract winners and prep next week",
    tabLink: "/?tab=x-updates",
    items: [
      { id: "friday-review", text: "Review all platform performance tabs" },
      { id: "friday-winners", text: "Capture top-performing formats/topics" },
      { id: "friday-next", text: "Draft next week’s schedule" },
    ],
  },
]

const weekContentPlan: ContentDayPlan[] = [
  {
    day: "Monday",
    pillar: "Expose & Protect",
    format: "Reel (60-90s script)",
    topic:
      "How fake agents in Yaba inflate rent with illegal inspection and agency fees.",
    hook: "If an agent says pay inspection first, pause there.",
    captionBody:
      "Agent wahala is not normal, and we should stop normalizing it.\n\n"
      + "This week, we tracked a 2-bedroom in Yaba listed at ₦1.4M/year.\n"
      + "Before move-in, one agent added: ₦20k inspection, 10% agency, 10% legal, then ‘agreement and damage fees are separate o.’\n\n"
      + "That is how ₦1.4M quietly becomes almost ₦1.9M. No long story.\n\n"
      + "At Houserite, we verify listings and show total move-in costs upfront so you can decide with clear eyes.\n"
      + "Protect the house seeker. Empower the honest landlord. Cut out the middleman.\n\n"
      + "CTA: Send us ‘YABA’ in DM and we’ll share verified options with transparent fees.",
    visualDescription:
      "Vertical reel. Scene 1: Split screen of ‘Advertised Rent: ₦1.4M’ vs ‘Final Ask: ₦1.9M’. Scene 2: Creator pointing at on-screen text ‘Inspection fee? Red flag.’ Scene 3: Checklist overlay ‘Verified landlord, real total cost, no hidden fees.’ B-roll of Yaba streets and Third Mainland Bridge traffic. End card: Houserite logo + ‘No agent extortion.’",
  },
  {
    day: "Tuesday",
    pillar: "Money Math",
    format: "Carousel (5-8 slides)",
    topic:
      "The true cost of renting a 2-bedroom in Surulere or Gbagada beyond headline rent.",
    hook: "Rent is not your real move-in cost in Lagos.",
    captionBody:
      "Most people budget for rent only, then sapa enters on payment day.\n\n"
      + "Use this simple formula: Total Move-In = Rent + Agreement + Legal + Caution + Service/Gate fees.\n\n"
      + "Example:\n"
      + "• Surulere 2-bedroom: ₦1.2M–₦1.7M/year\n"
      + "• Gbagada 2-bedroom: ₦1.5M–₦2.2M/year\n"
      + "Add-ons can push total by 20%–35%.\n\n"
      + "Our opinion is clear: if fees are not transparent from day one, walk away.\n"
      + "Protect the house seeker. Empower the honest landlord. Cut out the middleman.\n\n"
      + "CTA: Comment ‘MATH’ and we’ll send a free move-in budget template.",
    visualDescription:
      "7-slide carousel. Slide 1 title: ‘Rent vs Real Move-In Cost’. Slide 2: formula breakdown. Slide 3: Surulere sample budget with naira line items. Slide 4: Gbagada sample budget. Slide 5: ‘Hidden fees to question immediately.’ Slide 6: ‘Questions to ask before inspection.’ Slide 7 CTA: ‘Get verified, transparent listings on Houserite.’ Bright brand colors with naira symbols and clear tables.",
  },
  {
    day: "Wednesday",
    pillar: "The Direct Link",
    format: "Single Image + Caption",
    topic:
      "Why direct landlord-to-seeker connection beats agent back-and-forth in Ajah.",
    hook: "‘I am coming’ is not a housing strategy.",
    captionBody:
      "House seekers are tired of endless calls, delayed inspections, and moving targets.\n\n"
      + "In Ajah this week, a seeker got direct access to a verified landlord and closed faster because the numbers were clear from the start.\n\n"
      + "No fake urgency. No mystery charges. No ‘meet me first’ drama.\n\n"
      + "That direct link is the future of Nigerian real estate.\n"
      + "Protect the house seeker. Empower the honest landlord. Cut out the middleman.\n\n"
      + "CTA: Tap the link in bio to view verified direct listings.",
    visualDescription:
      "Single static image. Left side: frustrated seeker with phone and multiple missed calls labeled ‘Agent’. Right side: clean chat card ‘Verified Landlord ↔ Seeker, Transparent Terms’. Location tag ‘Ajah, Lagos’. Overlay text: ‘Direct beats drama.’",
  },
  {
    day: "Thursday",
    pillar: "Victory Stories",
    format: "Screenshot/Story",
    topic:
      "A realistic success story of a family securing a verified home in Gwarinpa without illegal fees.",
    hook: "They moved in without paying one illegal fee.",
    captionBody:
      "Victory story from Abuja 🎉\n\n"
      + "A young family searching in Gwarinpa almost paid two different ‘inspection coordinators.’\n"
      + "They switched to Houserite, reviewed verified details, and confirmed documents before payment.\n\n"
      + "Documents checked: Deed of Assignment, Survey Plan, and pending Governor’s Consent status was disclosed upfront.\n\n"
      + "Result: transparent pricing, no extortion, keys collected in 9 days.\n\n"
      + "This is the standard: clarity before commitment.\n"
      + "CTA: Reply ‘VERIFY’ and we’ll send our property document checklist.",
    visualDescription:
      "Instagram Story-style screenshot mock. Chat bubbles: ‘Is this still available?’ ‘Yes, verified.’ ‘Any hidden fees?’ ‘No, full breakdown attached.’ Overlay badges: ‘Gwarinpa’, ‘Move-in in 9 days’, ‘No illegal fees’. Small checklist sticker listing Deed of Assignment, Survey Plan, Governor’s Consent.",
  },
  {
    day: "Friday",
    pillar: "Engagement",
    format: "Poll/Interactive",
    topic:
      "Quick poll on the biggest pain point when renting in Lekki Phase 1 and Ibeju-Lekki.",
    hook: "Be honest: what frustrates you most when house hunting?",
    captionBody:
      "Friday poll time 🗳️\n\n"
      + "If you’ve searched in Lekki Phase 1 or Ibeju-Lekki, which one drains you most?\n\n"
      + "A) Hidden charges after inspection\n"
      + "B) Fake or duplicated listings\n"
      + "C) Commute reality (especially mainland connections)\n"
      + "D) Estate/service/gate fee surprises\n\n"
      + "Drop A, B, C, or D in comments.\n"
      + "We’ll publish a practical fix guide from your answers.\n\n"
      + "CTA: Vote now + tag one friend currently house hunting.",
    visualDescription:
      "Story poll card with four bold options A-D. Background split between Lekki Phase 1 skyline and developing roads in Ibeju-Lekki. Header text: ‘What is your biggest rental pain point?’ Footer sticker: ‘Vote now.’",
  },
  {
    day: "Saturday",
    pillar: "Lifestyle/Aspiration",
    format: "Image/Reel",
    topic:
      "The peace of moving into a verified home near your real daily route in Wuse 2.",
    hook: "A good home should reduce stress, not add drama.",
    captionBody:
      "The dream is not just a fine apartment.\n"
      + "The dream is peace of mind.\n\n"
      + "Imagine closing a verified home in Wuse 2 where documents are clear (C of O, Survey Plan), fees are transparent, and your daily movement actually makes sense.\n\n"
      + "No panic calls. No surprise bills. No omo onile-style intimidation.\n\n"
      + "That is what we are building every day at Houserite.\n"
      + "Protect the house seeker. Empower the honest landlord. Cut out the middleman.\n\n"
      + "CTA: Save this post and start your verified search this weekend.",
    visualDescription:
      "Aspirational image or short reel: calm morning in a tidy Wuse 2 apartment, keys on kitchen counter, soft natural light, person reviewing a transparent move-in cost sheet. Text overlay: ‘Verified home. Clear costs. Better life.’",
  },
]

function getWeekKey(date: Date) {
  const copy = new Date(date)
  const day = copy.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  copy.setDate(copy.getDate() + diffToMonday)
  copy.setHours(0, 0, 0, 0)

  const month = String(copy.getMonth() + 1).padStart(2, "0")
  const dayOfMonth = String(copy.getDate()).padStart(2, "0")

  return `${copy.getFullYear()}-${month}-${dayOfMonth}`
}

const STORAGE_PREFIX = "sm-calendar-weekly-checklist"

export function WeeklyWorkflow() {
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const weekKey = useMemo(() => getWeekKey(new Date()), [])
  const storageKey = `${STORAGE_PREFIX}-${weekKey}`

  const allItems = useMemo(
    () => weeklyBlocks.flatMap((block) => block.items.map((item) => item.id)),
    []
  )

  useEffect(() => {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return

    try {
      const parsed = JSON.parse(raw) as Record<string, boolean>
      setChecked(parsed)
    } catch {
      setChecked({})
    }
  }, [storageKey])

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(checked))
  }, [checked, storageKey])

  const completedCount = allItems.filter((id) => checked[id]).length
  const progress = Math.round((completedCount / allItems.length) * 100)

  const toggleItem = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const markAllDone = () => {
    const next: Record<string, boolean> = {}
    for (const id of allItems) next[id] = true
    setChecked(next)
  }

  const resetWeek = () => {
    setChecked({})
  }

  return (
    <div className="space-y-4">
      <Card className="border-emerald-200 bg-emerald-50">
        <CardHeader>
          <CardTitle className="text-2xl text-emerald-900">This Week’s Execution Tracker</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-medium text-emerald-900">
              <span>Progress</span>
              <span>{completedCount}/{allItems.length} complete ({progress}%)</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100">
              <div
                className="h-2 rounded-full bg-emerald-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={markAllDone} className="bg-emerald-700 hover:bg-emerald-800">
              Mark all done
            </Button>
            <Button onClick={resetWeek} variant="outline">
              Reset this week
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {weeklyBlocks.map((block) => (
          <Card key={block.title} className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-slate-900">{block.title}</CardTitle>
              <p className="text-sm text-slate-600">{block.subtitle}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {block.items.map((item) => (
                <label key={item.id} className="flex items-start gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(checked[item.id])}
                    onChange={() => toggleItem(item.id)}
                    className="mt-0.5 size-4 rounded border-slate-300"
                  />
                  <span>{item.text}</span>
                </label>
              ))}

              <Button asChild variant="outline" className="mt-2 w-full">
                <Link href={block.tabLink}>Open related tab</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        {weekContentPlan.map((dayPlan) => (
          <Card key={dayPlan.day} className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-slate-900">DAY: {dayPlan.day}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <p><span className="font-semibold text-slate-900">PILLAR:</span> {dayPlan.pillar}</p>
              <p><span className="font-semibold text-slate-900">FORMAT:</span> {dayPlan.format}</p>
              <p><span className="font-semibold text-slate-900">TOPIC:</span> {dayPlan.topic}</p>
              <p><span className="font-semibold text-slate-900">HOOK:</span> {dayPlan.hook}</p>
              <p className="whitespace-pre-line"><span className="font-semibold text-slate-900">CAPTION BODY:</span>{"\n"}{dayPlan.captionBody}</p>
              <p className="whitespace-pre-line"><span className="font-semibold text-slate-900">VISUAL DESCRIPTION:</span>{"\n"}{dayPlan.visualDescription}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
