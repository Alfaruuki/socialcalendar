import { NextResponse } from "next/server"

type Platform = "facebook" | "x" | "instagram" | "tiktok"

type MetricsResponse = {
  likes?: number
  comments?: number
  shares?: number
  views?: number
  reach?: number
  clicks?: number
  message?: string
  createdTime?: string
  note?: string
}

type InsightMetric = {
  name: string
  values?: Array<{ value: number | Record<string, number> }>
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

const extractXPostId = (url: string): string | null => {
  try {
    const parsed = new URL(url)
    const match = parsed.pathname.match(/\/status\/(\d+)/)
    return match?.[1] ?? null
  } catch {
    return null
  }
}

const extractInstagramShortcode = (url: string): string | null => {
  try {
    const parsed = new URL(url)
    const match = parsed.pathname.match(/\/(p|reel|tv)\/([^/?#]+)/)
    return match?.[2] ?? null
  } catch {
    return null
  }
}

const extractTikTokVideoId = (url: string): string | null => {
  try {
    const parsed = new URL(url)
    const direct = parsed.pathname.match(/\/video\/(\d+)/)
    if (direct) return direct[1]
    return null
  } catch {
    return null
  }
}

const fetchFacebookMetrics = async (url: string): Promise<MetricsResponse> => {
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN
  if (!token) {
    throw new Error("Missing FACEBOOK_PAGE_ACCESS_TOKEN in environment variables.")
  }

  const postId = extractFacebookPostId(url)
  if (!postId) {
    throw new Error("Could not extract Facebook post ID from link.")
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

  const response = await fetch(graphUrl, { cache: "no-store" })
  const json = (await response.json()) as {
    error?: { message?: string }
    message?: string
    created_time?: string
    shares?: { count?: number }
    likes?: { summary?: { total_count?: number } }
    comments?: { summary?: { total_count?: number } }
    insights?: { data?: InsightMetric[] }
  }

  if (!response.ok) {
    throw new Error(json.error?.message || "Failed to fetch Facebook post metrics.")
  }

  const insights = json.insights?.data

  return {
    likes: json.likes?.summary?.total_count ?? 0,
    comments: json.comments?.summary?.total_count ?? 0,
    shares: json.shares?.count ?? 0,
    views: readMetricValue(insights, "post_video_views"),
    reach: readMetricValue(insights, "post_impressions_unique"),
    clicks: readMetricValue(insights, "post_clicks"),
    message: json.message ?? "",
    createdTime: json.created_time ?? "",
  }
}

const fetchXMetrics = async (url: string): Promise<MetricsResponse> => {
  const token = process.env.X_BEARER_TOKEN
  if (!token) {
    throw new Error("Missing X_BEARER_TOKEN in environment variables.")
  }

  const postId = extractXPostId(url)
  if (!postId) {
    throw new Error("Could not extract X post ID from link.")
  }

  const endpoint = `https://api.x.com/2/tweets/${postId}?tweet.fields=created_at,public_metrics,text`
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })
  const json = (await response.json()) as {
    errors?: Array<{ message?: string }>
    data?: {
      text?: string
      created_at?: string
      public_metrics?: {
        like_count?: number
        reply_count?: number
        retweet_count?: number
        impression_count?: number
      }
    }
  }

  if (!response.ok || !json.data) {
    throw new Error(json.errors?.[0]?.message || "Failed to fetch X post metrics.")
  }

  const metrics = json.data.public_metrics

  return {
    likes: metrics?.like_count ?? 0,
    comments: metrics?.reply_count ?? 0,
    shares: metrics?.retweet_count ?? 0,
    reach: metrics?.impression_count ?? 0,
    clicks: 0,
    message: json.data.text ?? "",
    createdTime: json.data.created_at ?? "",
    note: "X clicks are not available from this endpoint.",
  }
}

const fetchInstagramMetrics = async (url: string): Promise<MetricsResponse> => {
  const shortcode = extractInstagramShortcode(url)
  if (!shortcode) {
    throw new Error("Could not extract Instagram shortcode from link.")
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  if (!token) {
    throw new Error("Missing INSTAGRAM_ACCESS_TOKEN. Instagram metrics require Graph API access.")
  }

  const endpoint = `https://graph.facebook.com/v23.0/ig_shortcode?shortcode=${encodeURIComponent(shortcode)}&access_token=${encodeURIComponent(token)}`
  const resolveResponse = await fetch(endpoint, { cache: "no-store" })
  const resolveJson = (await resolveResponse.json()) as {
    error?: { message?: string }
    ig_id?: string
  }

  if (!resolveResponse.ok || !resolveJson.ig_id) {
    throw new Error(resolveJson.error?.message || "Unable to resolve Instagram media ID from link.")
  }

  const mediaId = resolveJson.ig_id
  const metricsEndpoint = `https://graph.facebook.com/v23.0/${mediaId}?fields=caption,timestamp,like_count,comments_count,permalink&access_token=${encodeURIComponent(token)}`

  const mediaResponse = await fetch(metricsEndpoint, { cache: "no-store" })
  const mediaJson = (await mediaResponse.json()) as {
    error?: { message?: string }
    caption?: string
    timestamp?: string
    like_count?: number
    comments_count?: number
  }

  if (!mediaResponse.ok) {
    throw new Error(mediaJson.error?.message || "Failed to fetch Instagram metrics.")
  }

  return {
    likes: mediaJson.like_count ?? 0,
    comments: mediaJson.comments_count ?? 0,
    shares: 0,
    reach: 0,
    clicks: 0,
    message: mediaJson.caption ?? "",
    createdTime: mediaJson.timestamp ?? "",
    note: "Instagram shares/reach/clicks are not available from this endpoint.",
  }
}

const fetchTikTokMetrics = async (url: string): Promise<MetricsResponse> => {
  const videoId = extractTikTokVideoId(url)
  if (!videoId) {
    throw new Error("Could not extract TikTok video ID from link.")
  }

  const token = process.env.TIKTOK_ACCESS_TOKEN
  if (!token) {
    throw new Error("Missing TIKTOK_ACCESS_TOKEN. TikTok metrics require TikTok API access.")
  }

  const endpoint = "https://open.tiktokapis.com/v2/video/query/?fields=create_time,share_count,view_count,like_count,comment_count,title"
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ filters: { video_ids: [videoId] } }),
    cache: "no-store",
  })

  const json = (await response.json()) as {
    error?: { message?: string }
    data?: {
      videos?: Array<{
        create_time?: number
        share_count?: number
        view_count?: number
        like_count?: number
        comment_count?: number
        title?: string
      }>
    }
  }

  const video = json.data?.videos?.[0]
  if (!response.ok || !video) {
    throw new Error(json.error?.message || "Failed to fetch TikTok metrics.")
  }

  return {
    likes: video.like_count ?? 0,
    comments: video.comment_count ?? 0,
    shares: video.share_count ?? 0,
    views: video.view_count ?? 0,
    reach: video.view_count ?? 0,
    clicks: 0,
    message: video.title ?? "",
    createdTime: video.create_time ? new Date(video.create_time * 1000).toISOString() : "",
    note: "TikTok clicks are not available from this endpoint.",
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { platform?: Platform; url?: string }
    const platform = body.platform
    const url = body.url?.trim()

    if (!platform || !url) {
      return NextResponse.json({ error: "platform and url are required." }, { status: 400 })
    }

    let metrics: MetricsResponse
    if (platform === "facebook") metrics = await fetchFacebookMetrics(url)
    else if (platform === "x") metrics = await fetchXMetrics(url)
    else if (platform === "instagram") metrics = await fetchInstagramMetrics(url)
    else metrics = await fetchTikTokMetrics(url)

    return NextResponse.json(metrics)
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected error fetching social metrics.",
      },
      { status: 500 }
    )
  }
}
