"use client"

import { ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const themeData = [
  {
    id: "expose-protect",
    day: "Monday",
    name: "Expose & Protect",
    subtitle: "Trust & Verification",
    emotion: "Fear → Relief",
    what: "This is your shield pillar. It positions Houserite.ng as the protector of Nigerian house seekers against a predatory system. You are not just listing houses—you are exposing the scams that terrify your audience and showing them exactly how you keep them safe.",
    emotion_text: "Fear → Relief. Your audience is scared of losing their money. This pillar acknowledges that fear is rational and shows them the proof that you are the solution.",
    message: '"The market is dangerous. We make it safe. Here\'s the proof."',
    content_examples: [
      "Behind-the-scenes verification footage. Your team at a property gate, documents in hand.",
      '"We visited X listings this week. Only Y were real." Expose the numbers.',
      "Step-by-step breakdown of a common scam (inspection fees, fake agents, omo onile tricks).",
      'Red flags checklist: "5 signs a listing is fake before you pay a naira."',
      '"The documents we check before any house appears on our platform."',
      "Side-by-side: What an agent's WhatsApp photo looks like vs the actual property your team photographed.",
    ],
    caption_style: "Direct, investigative, protective older sibling energy. Lead with a shocking fact or a real story. End with a call to action that reinforces safety: \"Save this. Share it. Don't be a victim.\"",
  },
  {
    id: "money-math",
    day: "Tuesday",
    name: "Money Math",
    subtitle: "Education & Transparency",
    emotion: "Confusion → Clarity",
    what: "This is your teacher pillar. Nigerians are making the biggest financial decisions of their lives (rent, buy, build) with very little transparent information. Most people don't know what things truly cost until they are already in pain. This pillar empowers them with real numbers.",
    emotion_text: "Confusion → Clarity. Your audience feels overwhelmed and suspicious of hidden costs. This pillar puts a calculator in their hands and walks them through the real math.",
    message: '"Nobody tells you the full cost. We do. Here is your money, explained."',
    content_examples: [
      '"Total True Cost of Renting": Rent + Agency (if any) + Agreement Fee + Damage Deposit + Service Charge. Then show the Houserite version without the agency fee.',
      "Rent-to-income ratio calculator: \"You earn ₦X. Your rent should not exceed ₦Y. Here's why.\"",
      "Rent vs Buy comparison for specific neighborhoods (Yaba vs Ibeju-Lekki vs Gwarinpa).",
      '"How much you need to save monthly to buy land in [Location] by [Year]."',
      "Hidden fees tenants never budget for (estate gate fees, refuse disposal, NEPA connection charges).",
      "What a standard tenancy agreement should contain and what illegal clauses look like.",
    ],
    caption_style: "Patient, authoritative, slightly professorial. Use real naira figures. Break complex ideas into simple steps. End with a tool or resource: \"Use our calculator at the link in bio.\"",
  },
  {
    id: "direct-link",
    day: "Wednesday",
    name: "The Direct Link",
    subtitle: "How Houserite Works",
    emotion: "Frustration → Empowerment",
    what: "This is your product pillar. It explains and proves your unique value proposition: that Houserite.ng removes the middleman and creates a straight line between landlord and seeker. Every post in this pillar should answer the question: \"Why use Houserite instead of an agent?\"",
    emotion_text: "Frustration → Empowerment. Your audience is tired of being passed around, paying multiple people, and never getting straight answers. This pillar shows them there is a better way.",
    message: '"You don\'t need an agent. You need a direct link. That\'s what we built."',
    content_examples: [
      '"The Traditional Way" (seeker → agent → another agent → landlord) vs "The Houserite Way" (seeker → landlord). A simple diagram.',
      '"Why one honest landlord in Lekki switched from agents to Houserite."',
      '"Step-by-step: What happens after you click "Contact Landlord" on Houserite.ng.',
      '"The same house, two prices": Agent-listed price vs direct landlord price for the same property.',
      'Explain your business model transparently: "How does Houserite make money if we don\'t charge agency fees?" (Trust builds when you demystify yourself.)',
      '"From search to keys": A timeline of a real client\'s journey on Houserite.',
    ],
    caption_style: 'Clear, confident, slightly bold. You are the alternative to a painful status quo. Use simple diagrams, flowcharts, and before/after comparisons. End with an invitation: "Try the direct way. Link in bio."',
  },
  {
    id: "victory-stories",
    day: "Thursday",
    name: "Victory Stories",
    subtitle: "Social Proof & Community",
    emotion: "Doubt → Belief",
    what: 'This is your heart pillar. Nothing builds trust faster than a real Nigerian saying, "I used this. It worked. I am in my house now." This pillar turns your successful clients into your most powerful marketing force.',
    emotion_text: "Doubt → Belief. Your audience has heard too many promises. This pillar says: \"Don't believe us. Believe them.\"",
    message: '"Real people. Real houses. Real peace. It happened for them. It can happen for you."',
    content_examples: [
      "Client WhatsApp message screenshots (with permission, name and photo blurred).",
      "Short video testimonial: a happy tenant standing in their new apartment.",
      '"Where are they now?" Follow-up with a past client months after moving in.',
      "Before-and-after: The stress screenshot (client's first desperate message) vs the victory photo (keys in hand).",
      '"Our favorite moment this month": A story from your team about a client they\'ll never forget.',
      '"I almost gave up": A story of a client who was scammed before finding Houserite and finally got their home.',
      "Staff picks: A team member shares a listing they personally love and why.",
    ],
    caption_style: "Warm, emotional, celebratory. Let the client's own words carry the weight. Your role is to frame the story, not star in it. End with: \"Your own story is next. Start here.\"",
  },
  {
    id: "engagement",
    day: "Friday",
    name: "Engagement",
    subtitle: "Interactive & Community-Building",
    emotion: "Passive → Active",
    what: "This is your playground pillar. The goal here is not to sell or educate directly. The goal is to get your audience talking, typing, tapping, and sharing. High engagement signals to social media algorithms that your page matters, which amplifies everything else you post.",
    emotion_text: "Passive scrolling → Active participation. You want them to stop, think, and tap.",
    message: '"We are not just a platform. We are a community. Your opinion matters here."',
    content_examples: [
      "\"This or That\" polls with AI-generated property images (minimalist vs bold interior, Lekki vs Gwarinpa, rent vs buy).",
      '"Guess the rent": Show a verified property photo. Ask followers to guess the price. Reveal the answer in the comments or next post.',
      '"Fill in the blank: My dream home must have ______."',
      '"Which is worse? Omo Onile wahala or agent wahala? Explain in the comments."',
      "Q&A sticker sessions: \"Ask us anything about renting in Lagos. No question too small.\"",
      '"Tag someone who needs to see this verified listing right now."',
      '"What type of home matches your personality? Take our quick quiz in Stories."',
    ],
    caption_style: 'Playful, short, inviting. The caption is often just the question. Let the poll or quiz do the heavy lifting. Your CTA is the interaction itself: "Vote now," "Drop your answer," "Tag them."',
  },
  {
    id: "lifestyle-aspiration",
    day: "Saturday",
    name: "Lifestyle & Aspiration",
    subtitle: "Brand Values & Vision",
    emotion: "Longing → Inspiration",
    what: 'This is your soul pillar. It answers the question: "Beyond houses, what does Houserite.ng stand for?" This is where you sell the feeling of home, the pride of ownership, and the vision of what life looks like after someone uses your platform.',
    emotion_text: "Longing → Inspiration. Your audience is grinding. This pillar shows them what the grind is for.",
    message: '"The goal is not just a house. The goal is peace. Soft life. A place that is truly yours."',
    content_examples: [
      "Cinematic property walkthroughs (AI-generated or real) with a soft, inspirational soundtrack.",
      '"Soft life energy. This could be your Saturday mornings."',
      "Team spotlight: Who are the people behind Houserite? Show faces. Share stories.",
      "Founder's story: Why was Houserite built? What personal experience with agent wahala sparked it?",
      "Beautiful property photos with quotes about peace, home, or family.",
      '"A home you are proud to share. Found on Houserite."',
      "Community impact: How helping people find homes without wahala changes lives.",
      '"In My Houserite Era": Repost user-generated content of clients cooking, decorating, or relaxing in their new homes.',
    ],
    caption_style: "Warm, poetic, aspirational but not preachy. Shorter captions often work better here. Let the visual do most of the emotional work. End with a gentle reminder: \"This peace is possible. We can help you find it.\"",
  },
]

export function ThemeDetails() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
      <div>
        <h2 className="text-4xl font-bold tracking-tight text-slate-900">
          The Six Pillars of Houserite Content
        </h2>
        <p className="mt-2 text-lg text-slate-600">
          Every post should fall cleanly into one of these six pillars. When in doubt, check the purpose and ask: "Does this post achieve that goal?"
        </p>
      </div>

      <div className="grid gap-6">
        {themeData.map((theme) => (
          <Card key={theme.id} className="overflow-hidden bg-white border-l-4 border-l-blue-500">
            <CardHeader className="bg-slate-50 pb-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                      {theme.day}
                    </div>
                    <div className="text-sm text-slate-600">{theme.emotion}</div>
                  </div>
                  <CardTitle className="mt-2 text-2xl text-slate-900">{theme.name}</CardTitle>
                  <CardDescription className="text-base text-slate-700">{theme.subtitle}</CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              {/* What It Represents */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">What It Represents</h3>
                <p className="text-slate-700 leading-relaxed">{theme.what}</p>
              </div>

              {/* Core Emotion */}
              <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Core Emotion You Target</h3>
                <p className="text-slate-700">{theme.emotion_text}</p>
              </div>

              {/* Brand Message */}
              <div className="rounded-lg bg-indigo-50 p-4 border border-indigo-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Brand Message</h3>
                <p className="text-lg text-indigo-700 font-semibold italic">{theme.message}</p>
              </div>

              {/* Content Examples */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Content Examples</h3>
                <ul className="space-y-2">
                  {theme.content_examples.map((example, idx) => (
                    <li key={idx} className="flex gap-3 text-slate-700">
                      <ChevronRight className="size-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Caption Style */}
              <div className="rounded-lg bg-emerald-50 p-4 border border-emerald-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Expected Caption Style</h3>
                <p className="text-slate-700 leading-relaxed">{theme.caption_style}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Table */}
      <Card className="bg-white mt-8">
        <CardHeader>
          <CardTitle className="text-2xl">Quick Reference Guide</CardTitle>
          <CardDescription>
            At a glance: pillar breakdown with emotions and purposes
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
                {themeData.map((theme) => (
                  <tr key={theme.id} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{theme.day}</td>
                    <td className="px-4 py-3 font-medium text-blue-600">{theme.name}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {theme.name === "Expose & Protect" && "Prove we keep them safe"}
                      {theme.name === "Money Math" && "Teach them the real costs"}
                      {theme.name === "The Direct Link" && "Show how we cut out agents"}
                      {theme.name === "Victory Stories" && "Let happy clients speak for us"}
                      {theme.name === "Engagement" && "Get them talking and tapping"}
                      {theme.name === "Lifestyle & Aspiration" && "Sell the feeling of home"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{theme.emotion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
