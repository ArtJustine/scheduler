
import { getAuthedUser, isWorkspaceMember } from "@/lib/server-auth"
import { NextResponse } from "next/server"
import { adminDb } from "@/lib/firebase-admin"
import { publishPost } from "@/lib/scheduler-service"

export const maxDuration = 300; // Allow up to 300 seconds for execution (Vercel Pro Limit)
export const dynamic = 'force-dynamic';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getAuthedUser(request)
        if (!user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
        }

        const { id: postId } = await params
        if (!adminDb) throw new Error("Database not initialized")

        // Using Admin SDK syntax
        const postRef = adminDb.collection("posts").doc(postId)
        const postSnap = await postRef.get()

        if (!postSnap.exists) {
            return NextResponse.json({ error: "Post not found" }, { status: 404 })
        }

        const postData = postSnap.data() || {}

        const allowed =
            postData.userId === user.uid ||
            (!!postData.workspaceId && (await isWorkspaceMember(postData.workspaceId, user.uid)))
        if (!allowed) {
            return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
        }
        if (postData.status === "publishing" || postData.status === "published") {
            return NextResponse.json({ success: false, error: `Post is already ${postData.status}.` }, { status: 409 })
        }

        // Set scheduledFor to now if it's in the future and the user wants to publish now
        // And ensure status is scheduled so publishPost accepts it (though publishPost logic doesn't strictly check status before running, it updates it)
        await postRef.update({
            scheduledFor: new Date().toISOString(),
            status: "scheduled"
        })

        // DIRECTLY call publishPost for this specific ID
        // This bypasses any query logic or index issues in checkScheduledPosts
        await publishPost(postData.userId, postId, { ...postData, id: postId })

        // Refresh the status
        const updatedSnap = await postRef.get()
        const updatedPost = updatedSnap.data()

        if (updatedPost?.status === "published") {
            return NextResponse.json({ success: true, message: "Post published successfully!" })
        } else if (updatedPost?.status === "partial") {
            return NextResponse.json({
                success: false,
                partial: true,
                message: updatedPost.error || "Post partially published. Some platforms failed."
            })
        } else if (updatedPost?.status === "failed") {
            return NextResponse.json({
                success: false,
                error: updatedPost.error || "Publishing failed. Check account connection."
            })
        } else {
            return NextResponse.json({
                success: true,
                message: "Publishing process started. It might take a minute."
            })
        }

    } catch (error: any) {
        console.error("Manual publish error:", error)
        return NextResponse.json({ error: error.message || "Failed to publish" }, { status: 500 })
    }
}
