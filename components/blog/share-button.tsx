"use client"

import { useState } from "react"
import { Share2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ShareButton({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // User closed the share sheet or the browser blocked clipboard access
    }
  }

  return (
    <Button
      onClick={handleShare}
      className="rounded-full bg-primary text-primary-foreground px-10 py-6 h-auto text-lg font-bold transition-all hover:scale-105 active:scale-95 border-0 shadow-xl shadow-primary/20"
    >
      {copied ? <Check className="h-5 w-5 mr-3" /> : <Share2 className="h-5 w-5 mr-3" />}
      {copied ? "Link copied" : "Share Insight"}
    </Button>
  )
}
