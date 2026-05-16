export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "") || "http://localhost:4000"

export const backendFetch = (path: string, init?: RequestInit) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const headers = new Headers(init?.headers)

  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("smcc_session_token")
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`)
    }
  }

  return fetch(`${BACKEND_URL}${normalizedPath}`, {
    ...init,
    headers,
  })
}
