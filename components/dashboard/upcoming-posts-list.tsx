import { formatDistanceToNow } from "date-fns"
import { Calendar } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { getSocialAccounts } from "@/lib/firebase/social-accounts"
import { cn } from "@/lib/utils"

import type { PostType } from "@/types/post"

interface UpcomingPostsListProps {
  posts: PostType[]
}

export function UpcomingPostsList({ posts = [] }: UpcomingPostsListProps) {
  const [socialAccounts, setSocialAccounts] = useState<any>(null)

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const accounts = await getSocialAccounts()
        setSocialAccounts(accounts)
      } catch (error) {
        console.error("Error loading social accounts for list:", error)
      }
    }
    loadAccounts()
  }, [])

  // Ensure posts is always an array
  const safePostsArray = Array.isArray(posts) ? posts : []

  if (safePostsArray.length === 0) {
    return <div className="text-center py-4 text-muted-foreground">No upcoming posts scheduled.</div>
  }

  return (
    <div className="space-y-4">
      {safePostsArray.map((post) => (
        <Link
          key={post.id}
          href={`/dashboard/post/${post.id}`}
          className="flex items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors hover:bg-muted/50"
        >
          <Calendar className="mt-0.5 h-5 w-5 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="font-medium leading-none">{(post.title || post.content || post.description || "Untitled post").substring(0, 50)}</p>
            <p className="text-xs text-muted-foreground">
              {post.scheduledFor
                ? `Scheduled for ${formatDistanceToNow(new Date(post.scheduledFor), { addSuffix: true })}`
                : "Not scheduled"}
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium capitalize bg-primary/10 text-primary">
            {['instagram', 'youtube', 'facebook', 'x', 'linkedin', 'bluesky', 'threads', 'pinterest', 'tiktok'].includes((post.platform || "").toLowerCase()) && (
              <div className="bg-white h-5 w-5 rounded-full flex items-center justify-center border border-black/5 shadow-sm overflow-hidden">
                <img
                  src={socialAccounts?.[post.platform!.toLowerCase()]?.profileImage || `/${post.platform?.toLowerCase()}.webp`}
                  alt={post.platform}
                  referrerPolicy="no-referrer"
                  className={cn(
                    "rounded-full",
                    socialAccounts?.[post.platform!.toLowerCase()]?.profileImage ? "h-full w-full object-cover" : "h-[65%] w-[65%] object-contain"
                  )}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `/${post.platform?.toLowerCase()}.webp`;
                    (e.target as HTMLImageElement).classList.add('h-[65%]', 'w-[65%]', 'object-contain');
                    (e.target as HTMLImageElement).classList.remove('h-full', 'w-full', 'object-cover');
                  }}
                />
              </div>
            )}
            {post.platform || "Multiple"}
          </div>
        </Link>
      ))}
    </div>
  )
}
