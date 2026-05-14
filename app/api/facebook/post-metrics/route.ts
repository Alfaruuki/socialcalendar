import { NextResponse } from "next/server"

type InsightMetric = {
  name: string
  values?: Array<{ value: number | Record<string, number> }>
}

type FacebookPostResponse = {
  message?: string
  created_time?: string
  shares?: { count?: number }
  likes?: { summary?: { total_count?: number } }
  comments?: { summary?: { total_count?: number } }
  insights?: { data?: InsightMetric[] }
}

const extractFacebookPostId = (url: string): string | null => {
  try {
    const parsed = new URL(url)
    const path = parsed.pathname

    const postsMatch = path.match(/\/posts\/(\d+)/)
    if (postsMatch) return postsMatch[1]

    const videosMatch = path.match(/\/videos\/(\d+)/)
    if (videosMatch) return videosMatch[1]

    const reelsMatch = path.match(/\/reel\/(\d+)/)
    if (reelsMatch) return reelsMatch[1]

    const storyFbid = parsed.searchParams.get("story_fbid")
    if (storyFbid) return storyFbid

    return null
  } catch {
    return null
  }
}

const readMetricValue = (insights: InsightMetric[] | undefined, metricName: string) => {
  const metric = insights?.find((item) => item.name === metricName)
  const raw = metric?.values?.[0]?.value

  if (typeof raw === "number") return raw
  if (raw && typeof raw === "object") {
    return Object.values(raw).reduce((sum, value) => sum + value, 0)
  }

  return 0
}

export async function POST(request: Request) {
  try {
    const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN

    if (!token) {
      return NextResponse.json(
        {
          error:
            "Missing FACEBOOK_PAGE_ACCESS_TOKEN in environment variables.",
        },
        { status: 500 }
      )
    }

    const body = (await request.json()) as { url?: string; postId?: string }
    const inputUrl = body.url?.trim()

    const postId = body.postId?.trim() || (inputUrl ? extractFacebookPostId(inputUrl) : null)
    if (!postId) {
      return NextResponse.json(
        {
          error:
            "Could not extract Facebook post ID from link. Use links containing /posts/{id}, /videos/{id}, /reel/{id}, or story_fbid.",
        },
        { status: 400 }
      )
    }

    const fields = [
      "message",
      "created_time",
      "shares",
      "likes.summary(true).limit(0)",
      "comments.summary(true).limit(0)",
      "insights.metric(post_impressions,post_impressions_unique,post_clicks,post_video_views)",
    ].join(",")

    const graphUrl = `https://graph.facebook.com/v23.0/${postId}?fields=${encodeURIComponent(fields)}&access_token=${encodeURIComponent(token)}`

    const response = await fetch(graphUrl, {
      method: "GET",
      cache: "no-store",
    })

    const json = (await response.json()) as FacebookPostResponse & { error?: { message?: string } }

    if (!response.ok) {
      return NextResponse.json(
        {
          error: json.error?.message || "Failed to fetch Facebook post metrics.",
        },
        { status: response.status }
      )
    }

    const insights = json.insights?.data

    const likes = json.likes?.summary?.total_count ?? 0
    const comments = json.comments?.summary?.total_count ?? 0
    const shares = json.shares?.count ?? 0
    const views = readMetricValue(insights, "post_video_views")
    const reach = readMetricValue(insights, "post_impressions_unique")
    const clicks = readMetricValue(insights, "post_clicks")

    return NextResponse.json({
      likes,
      comments,
      shares,
      views,
      reach,
      clicks,
      message: json.message ?? "",
      createdTime: json.created_time ?? "",
    })
  } catch {
    return NextResponse.json(
      {
        error: "Unexpected error fetching Facebook metrics.",
      },
      { status: 500 }
    )
  }
}
