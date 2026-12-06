import { NextRequest, NextResponse } from "next/server"
import { Timestamp } from "firebase-admin/firestore"
import { adminDb } from "@/lib/firebase-admin"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    const email = typeof body?.email === "string" ? body.email.toLowerCase().trim() : ""

    if (email.length > 254 || !/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email)) {
      return NextResponse.json({ success: false, message: "Please enter a valid email" }, { status: 400 })
    }

    const waitlist = adminDb.collection("waitlist")
    const existing = await waitlist.where("email", "==", email).limit(1).get()
    if (!existing.empty) {
      return NextResponse.json({ success: false, message: "This email is already on the waitlist" }, { status: 409 })
    }

    await waitlist.doc(email).set({ email, createdAt: Timestamp.now(), status: "pending" })
    return NextResponse.json({ success: true, message: "Successfully added to waitlist" })
  } catch (error) {
    console.error("Waitlist API error:", error)
    return NextResponse.json({ success: false, message: "Failed to add to waitlist. Please try again." }, { status: 500 })
  }
}
