"use client"

import { Suspense } from "react"
import { AnalyticsView } from "@/components/dashboard/analytics-view"

export const dynamic = "force-dynamic"

export default function AnalyticsPage() {
  return (
    <Suspense fallback={null}>
      <AnalyticsView />
    </Suspense>
  )
}
