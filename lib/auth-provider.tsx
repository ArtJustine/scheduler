"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { onAuthStateChange } from "@/lib/firebase/auth"

interface AuthContextType {
  user: any
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Listen to real Firebase Auth changes
    const unsubscribe = onAuthStateChange((currentUser) => {
      setUser(currentUser)
      setLoading(false)

      // Set userId cookie for API routes that need it
      if (currentUser) {
        document.cookie = `userId=${currentUser.uid}; path=/; max-age=2592000; SameSite=Lax`
      } else {
        document.cookie = "userId=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
      }
    })

    return () => unsubscribe()
  }, [])

  // Redirect logic for authentication
  useEffect(() => {
    if (!loading) {
      // If user is not logged in and trying to access protected routes
      const isAuthRoute = pathname && (pathname.startsWith("/login") || pathname.startsWith("/signup"))
      const isResetRoute = pathname === "/forgot-password"
      const isWaitlistRoute = pathname === "/waitlist" || pathname === "/thank-you"
      const isCmsRoute = pathname?.startsWith("/admin")
      const isPublicRoute =
        pathname === "/" ||
        isAuthRoute ||
        isResetRoute ||
        isWaitlistRoute ||
        isCmsRoute ||
        pathname?.startsWith("/blog") ||
        pathname?.startsWith("/features") ||
        pathname?.startsWith("/pricing") ||
        pathname?.startsWith("/about") ||
        pathname?.startsWith("/u/") ||
        pathname?.startsWith("/privacy") ||
        pathname?.startsWith("/terms")

      if (!user && !isPublicRoute) {
        router.push("/login")
      }

      // If user is logged in and trying to access auth routes
      if (user && isAuthRoute) {
        router.push("/dashboard")
      }
    }
  }, [user, loading, pathname, router])

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
