"use client"

import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { clearAuthSession } from "@/lib/auth-client"

export function AuthHeaderAction() {
  const router = useRouter()

  const handleLogout = () => {
    clearAuthSession()
    router.push("/?tab=guide")
    router.refresh()
  }

  return (
    <Button className="h-10 bg-white text-blue-700 hover:bg-blue-50" onClick={handleLogout}>
      LOGOUT
    </Button>
  )
}
