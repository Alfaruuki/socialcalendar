export type AuthUser = {
  id: number
  fullName: string
  email: string
}

const AUTH_TOKEN_KEY = "smcc_auth_token"
const AUTH_USER_KEY = "smcc_auth_user"
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7

export const saveAuthSession = (token: string, user: AuthUser) => {
  if (typeof window === "undefined") return

  localStorage.setItem(AUTH_TOKEN_KEY, token)
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  document.cookie = `${AUTH_TOKEN_KEY}=${encodeURIComponent(token)}; Path=/; Max-Age=${AUTH_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`
}

export const clearAuthSession = () => {
  if (typeof window === "undefined") return

  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(AUTH_USER_KEY)
  document.cookie = `${AUTH_TOKEN_KEY}=; Path=/; Max-Age=0; SameSite=Lax`
}

export const getAuthToken = () => {
  if (typeof window === "undefined") return null
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export const getAuthUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null

  const value = localStorage.getItem(AUTH_USER_KEY)
  if (!value) return null

  try {
    const parsed = JSON.parse(value) as AuthUser
    if (!parsed?.id || !parsed?.email || !parsed?.fullName) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}
