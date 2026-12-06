"use client"

import { useState } from "react"
import { ArrowUpRight, Users, Loader2, Youtube, Share2, Instagram, Clock, ImageIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"
import { formatMetric, metricValue, supportsMetric, syncLabel } from "@/lib/metrics"

interface PlatformStatsProps {
  platform: string;
  postCount?: number;
  account?: any;
  connected?: boolean;
  username?: string;
  profileImage?: string;
}

export function PlatformStats({
  platform,
  postCount = 0,
  account,
  connected = false,
  username,
  profileImage
}: PlatformStatsProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isConnecting, setIsConnecting] = useState(false)

  const handleConnect = async () => {
    setIsConnecting(true)

    try {
      const { firebaseAuth } = await import("@/lib/firebase-client")
      const user = firebaseAuth?.currentUser

      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to connect social media accounts.",
          variant: "destructive",
        })
        setIsConnecting(false)
        return
      }

      // Get current workspace
      const { getActiveWorkspace } = await import("@/lib/firebase/workspaces")
      const workspace = await getActiveWorkspace(user.uid)
      const workspaceId = workspace?.id || ""

      window.location.href = `/api/auth/${platform.toLowerCase()}?userId=${user.uid}&workspaceId=${workspaceId}`
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: `Could not connect to ${platform}. Please try again.`,
        variant: "destructive",
      })
      setIsConnecting(false)
    }
  }

  const getPlatformColors = (platform: string) => {
    return "text-primary bg-primary/10";
  }

  return (
    <Card className={cn(connected && "border-primary/20 shadow-sm")}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
          <div className="relative group">
            {connected && profileImage ? (
              <img
                src={profileImage}
                alt={username}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-full border border-gray-100 shadow-sm object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `/${platform.toLowerCase() === 'x' ? 'x' : platform.toLowerCase()}.webp`;
                  (e.target as HTMLImageElement).classList.add('p-1.5', 'object-contain');
                  (e.target as HTMLImageElement).classList.remove('object-cover');
                }}
              />
            ) : (
              <div className={cn("h-8 w-8 rounded-full flex items-center justify-center bg-white shadow-sm border border-gray-100 shrink-0")}>
                <img
                  src={`/${platform.toLowerCase() === 'x' ? 'x' : platform.toLowerCase()}.webp`}
                  alt={platform}
                  className="h-[65%] w-[65%] object-contain"
                  onError={(e) => {
                    // Last resort: Luckily we have some platform icons imported from lucide-react
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}
            {/* Platform indicator icon if connected */}
            {connected && (
              <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm border border-gray-100 h-4 w-4 flex items-center justify-center">
                <img
                  src={`/${platform.toLowerCase() === 'x' ? 'x' : platform.toLowerCase()}.webp`}
                  alt={platform}
                  referrerPolicy="no-referrer"
                  className="h-[80%] w-[80%] object-contain"
                />
              </div>
            )}
          </div>
          <div>
            <CardTitle className="text-sm font-medium">{platform}</CardTitle>
            {connected && username && (
              <p className="text-[10px] text-muted-foreground truncate max-w-[100px]">{username}</p>
            )}
          </div>
        </div>
        {connected && account?.syncStatus === "reconnect" ? (
          <div className="bg-amber-500/15 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Reconnect
          </div>
        ) : connected ? (
          <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
            Connected
          </div>
        ) : (
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
            Not Connected
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mt-2">
          {supportsMetric(platform, "followers") && (
          <div>
            <div className="text-2xl font-bold">{formatMetric(metricValue(platform, account, "followers"))}</div>
            <CardDescription className="flex items-center text-[10px]">
              <Users className="mr-1 h-3 w-3" />
              {platform.toLowerCase() === "youtube" ? "Subscribers" : "Followers"}
            </CardDescription>
          </div>
          )}
          <div>
            <div className="text-2xl font-bold">{formatMetric(metricValue(platform, account, "posts"))}</div>
            <CardDescription className="flex items-center text-[10px]">
              <ImageIcon className="mr-1 h-3 w-3" />
              {platform.toLowerCase() === "youtube" ? "Videos" : "Posts"}
            </CardDescription>
          </div>
        </div>

        {connected && (
          <p className={cn("mt-3 text-[10px]", account?.syncStatus === "reconnect" ? "text-amber-600" : "text-muted-foreground")}>
            {syncLabel(account, platform)}
          </p>
        )}

        <div className="mt-6 pt-4 border-t">
          <div className="flex items-center justify-between text-xs mb-4">
            <div className="text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Scheduled
            </div>
            <div className="font-semibold">{postCount}</div>
          </div>

          {connected ? (
            <Button
              variant="outline"
              size="sm"
              className="w-full h-8 text-xs font-medium"
              onClick={() => router.push(`/dashboard/analytics?platform=${platform.toLowerCase()}`)}
            >
              Analytics Dashboard
              <ArrowUpRight className="ml-1.5 h-3 w-3" />
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              className="w-full h-8 text-xs font-medium"
              onClick={handleConnect}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <>
                  <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Connect {platform}
                  <ArrowUpRight className="ml-1.5 h-3 w-3" />
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

