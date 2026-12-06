"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

export function FloatingIcon({ children, className, initialPos }: { children: React.ReactNode, className?: string, initialPos: { top?: string, left?: string, right?: string, bottom?: string } }) {
  const [pos, setPos] = useState(initialPos)

  const handleInteraction = () => {
    const randomTop = Math.floor(Math.random() * 70) + 5 + "%"
    const randomLeft = Math.floor(Math.random() * 70) + 5 + "%"
    setPos({ top: randomTop, left: randomLeft, right: "auto", bottom: "auto" })
  }

  return (
    <div
      className={cn(
        "absolute transition-all duration-1000 ease-in-out pointer-events-auto cursor-help",
        className
      )}
      style={pos}
      onMouseEnter={handleInteraction}
      onClick={handleInteraction}
    >
      {children}
    </div>
  )
}
