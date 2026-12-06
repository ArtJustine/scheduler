"use client"

import { useEffect, useRef } from "react"
import { useAuth } from "@/lib/auth-provider"
import { authFetch } from "@/lib/auth-fetch"
import { useToast } from "@/hooks/use-toast"

/** While the dashboard is open, sends any post whose time has arrived. */
export function DuePostRunner() {
  const { user } = useAuth()
  const { toast } = useToast()
  const running = useRef(false)

  useEffect(() => {
    if (!user) return

    const run = async () => {
      if (running.current) return
      running.current = true
      try {
        const res = await authFetch("/api/posts/run-due", { method: "POST" })
        const data = await res.json()
        if (data.processed > 0) {
          toast({
            title: "Scheduled posts processed",
            description: "Refresh the calendar to see the result.",
          })
        }
      } catch {
        // Try again on the next tick
      } finally {
        running.current = false
      }
    }

    run()
    const timer = setInterval(run, 60_000)
    return () => clearInterval(timer)
  }, [user, toast])

  return null
}
