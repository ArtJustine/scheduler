import { getAuthedUser } from "@/lib/server-auth"
import { NextResponse } from "next/server"
import { adminDb } from "@/lib/firebase-admin"
import { publishPost } from "@/lib/scheduler-service"

export const maxDuration = 300
export const dynamic = "force-dynamic"

// Anything older than this is left alone so a long-forgotten post never goes out by surprise
const MAX_LATE_MS = 24 * 60 * 60 * 1000

/** Publishes the signed-in user's own posts that are due. Backup for when the cron timer is late. */
export async function POST(request: Request) {
  try {
    const user = await getAuthedUser(request)
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }
    if (!adminDb) throw new Error("Database not initialized")

    const snapshot = await adminDb
      .collection("posts")
      .where("userId", "==", user.uid)
      .where("status", "==", "scheduled")
      .get()

    const now = Date.now()
    const due = snapshot.docs.filter((doc) => {
      const late = now - new Date(doc.data().scheduledFor).getTime()
      return late >= 0 && late <= MAX_LATE_MS
    })

    await Promise.allSettled(due.map((doc) => publishPost(user.uid, doc.id, doc.data())))

    return NextResponse.json({ success: true, processed: due.length })
  } catch (error: any) {
    console.error("Run due posts error:", error?.message || error)
    return NextResponse.json({ success: false, error: "Could not check due posts" }, { status: 500 })
  }
}
