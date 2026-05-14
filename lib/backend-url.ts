export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "") || "http://localhost:4000"

export const backendFetch = (path: string, init?: RequestInit) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  return fetch(`${BACKEND_URL}${normalizedPath}`, init)
}
