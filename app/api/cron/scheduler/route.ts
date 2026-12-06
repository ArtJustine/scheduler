import { getAuthedUser } from "@/lib/server-auth"
import { NextResponse, after } from "next/server"
import { checkScheduledPosts } from "@/lib/scheduler-service"
import { config } from "@/lib/config"
import { checkScheduledArticles } from "@/lib/articles/service"

// Force dynamic rendering — cron routes must never be statically pre-rendered
export const dynamic = "force-dynamic"
// Time allowed for publishing, including video processing, after the response is sent
export const maxDuration = 300

async function isAuthorizedRequest(request: Request): Promise<boolean> {
  const expected = config.app.cronSecret
  const authHeader = request.headers.get("authorization")

  // Cron callers send Authorization: Bearer <CRON_SECRET>
  if (expected && authHeader === `Bearer ${expected}`) return true

  // Allow unauthenticated local dev when no secret is configured
  if (process.env.NODE_ENV !== "production" && !expected) return true

  // Admins can trigger it from the dashboard
  return !!(await getAuthedUser(request))?.isAdmin
}

async function handle(request: Request) {
  if (!(await isAuthorizedRequest(request))) {
    console.warn(`Cron ${request.method}: Unauthorized`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Reply right away so timer services don't time out, then do the publishing
  after(async () => {
    console.log("Cron: Starting scheduler at", new Date().toISOString())
    try {
      await checkScheduledPosts()
      console.log("Cron: Scheduler completed at", new Date().toISOString())
    } catch (error: any) {
      console.error("Cron: Error:", error?.message || error)
    }
    // Articles run on their own so a failed social post never blocks them
    try {
      await checkScheduledArticles()
    } catch (error: any) {
      console.error("Cron: Article error:", error?.message || error)
    }
  })

  return NextResponse.json({ success: true, message: "Scheduler started" })
}

export const GET = handle
export const POST = handle
