import { NextRequest, NextResponse } from "next/server"
import { FieldValue } from "firebase-admin/firestore"
import { adminDb } from "@/lib/firebase-admin"

// POST - Increment view count
export async function POST(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
    try {
        const { slug } = await params
        const snap = await adminDb.collection("blog_posts").where("slug", "==", slug).limit(1).get()
        if (snap.empty || snap.docs[0].data().status !== "published") {
            return NextResponse.json({ error: "Post not found" }, { status: 404 })
        }
        await snap.docs[0].ref.update({ views: FieldValue.increment(1) })
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error incrementing views:", error)
        return NextResponse.json({ error: "Failed to increment views" }, { status: 500 })
    }
}
