"use client"

import { usePathname } from "next/navigation"
import { platformName } from "@/lib/metrics"

const TITLES: Record<string, string> = {
  create: "Create Post",
  library: "Content Library",
  "link-in-bio": "Link-in-Bio",
}

export function PageTitle() {
  const [, , section, detail] = usePathname().split("/")
  let title = "Dashboard"
  if (section === "platform" && detail) title = platformName(detail)
  else if (section) title = TITLES[section] || platformName(section)
  return <span className="text-sm font-medium text-muted-foreground">{title}</span>
}
