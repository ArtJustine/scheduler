import { collection, getDocs } from "firebase/firestore"
import { firebaseDb } from "@/lib/firebase-client"

export interface WaitlistEntry {
    id?: string
    email: string
    createdAt: string
    status: "pending" | "invited" | "joined"
}

/**
 * Get all waitlist entries (admin only)
 */
export async function getWaitlistSignups(): Promise<WaitlistEntry[]> {
    try {
        const waitlistRef = collection(firebaseDb!, "waitlist")
        // Try to get docs. We'll sort them in memory to avoid index requirements
        const snapshot = await getDocs(waitlistRef)

        const signups = snapshot.docs.map((doc) => {
            const data = doc.data()
            let createdAt = new Date().toISOString()

            if (data.createdAt) {
                try {
                    createdAt = typeof data.createdAt.toDate === 'function'
                        ? data.createdAt.toDate().toISOString()
                        : new Date(data.createdAt).toISOString()
                } catch (e) {
                    console.warn(`Invalid date for doc ${doc.id}:`, data.createdAt)
                }
            }

            return {
                id: doc.id,
                email: data.email || "",
                createdAt: createdAt,
                status: data.status || "pending",
            } as WaitlistEntry
        })

        // Sort by date descending in memory
        return signups.sort((a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
    } catch (error: any) {
        console.error("Error getting waitlist signups:", error)
        return []
    }
}
