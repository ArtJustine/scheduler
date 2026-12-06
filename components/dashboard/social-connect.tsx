"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Instagram, Youtube, Video, Trash2, Loader2, AlertCircle, Facebook, Twitter, MessageSquare, Share2, CheckCircle2, Linkedin } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface SocialConnectProps {
  connectedAccounts?: {
    platform: string
    username: string
    connected: boolean
    profileImage?: string
    needsReconnect?: boolean
  }[]
  onConnect?: (platform: string) => void
  onDisconnect?: (platform: string) => void
}

export function SocialConnect({ connectedAccounts = [], onConnect, onDisconnect }: SocialConnectProps) {
  const { toast } = useToast()
  const [isConnecting, setIsConnecting] = useState<string | null>(null)
  const [isDisconnecting, setIsDisconnecting] = useState<string | null>(null)

  const handleConnect = async (platform: string) => {
    setIsConnecting(platform)

    try {
      // Get current user ID from Firebase Auth
      const { firebaseAuth } = await import("@/lib/firebase-client")
      const user = firebaseAuth?.currentUser

      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to connect social media accounts.",
          variant: "destructive",
        })
        setIsConnecting(null)
        return
      }

      // Get current workspace
      const { getActiveWorkspace } = await import("@/lib/firebase/workspaces")
      const workspace = await getActiveWorkspace(user.uid)
      const workspaceId = workspace?.id || ""

      // Redirect to the OAuth flow with user ID and workspace ID
      if (onConnect) {
        onConnect(platform)
      } else if (platform.toLowerCase() === "bluesky") {
        // Bluesky uses App Passwords, so we redirect to a local form page
        window.location.href = `/dashboard/connections/bluesky?userId=${user.uid}&workspaceId=${workspaceId}`
      } else {
        // Use the actual OAuth endpoint with userId
        window.location.href = `/api/auth/${platform.toLowerCase()}?userId=${user.uid}&workspaceId=${workspaceId}`
      }
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: `Could not connect to ${platform}. Please try again.`,
        variant: "destructive",
      })
      setIsConnecting(null)
    }
  }

  const handleDisconnect = async (platform: string) => {
    setIsDisconnecting(platform)

    try {
      if (onDisconnect) {
        onDisconnect(platform)

        toast({
          title: "Account Disconnected",
          description: `Your ${platform} account has been disconnected.`,
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Could not disconnect from ${platform}. Please try again.`,
        variant: "destructive",
      })
    } finally {
      setIsDisconnecting(null)
    }
  }

  const getPlatformIcon = (platform: string) => {
    const iconPath = `/${platform.toLowerCase()}.webp`
    const alt = platform

    // Map some platform names to their icon files if they differ
    let finalPath = iconPath
    if (platform.toLowerCase() === "twitter" || platform.toLowerCase() === "x") {
      finalPath = "/x.webp"
    } else if (platform.toLowerCase() === "threads") {
      finalPath = "/threads.webp"
    }

    return (
      <div className="bg-white rounded-full shadow-sm border border-black/5 flex items-center justify-center h-8 w-8 shrink-0">
        <img
          src={finalPath}
          alt={alt}
          className="h-[65%] w-[65%] object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>
    )
  }

  const platforms = [
    {
      name: "Facebook",
      description: "Connect your Facebook Page to schedule and publish posts",
      disabled: false,
    },
    {
      name: "Instagram",
      description: "Connect your Instagram Business account to schedule posts and stories",
      disabled: false,
    },
    {
      name: "TikTok",
      description: "Connect your TikTok account to schedule videos and view analytics",
      disabled: false,
    },
    {
      name: "YouTube",
      description: "Connect your YouTube account to schedule videos and view analytics",
      disabled: false,
    },
    {
      name: "Threads",
      description: "Connect your Threads account to schedule and publish posts",
      disabled: false,
    },
    {
      name: "Pinterest",
      description: "Connect your Pinterest account to schedule and publish pins",
      disabled: false,
    },
    {
      name: "LinkedIn",
      description: "Connect your LinkedIn profile to schedule and publish posts",
      disabled: false,
    },
    {
      name: "X",
      description: "Connect your X account to schedule and publish posts",
      disabled: false,
    },
    {
      name: "Bluesky",
      description: "Connect your Bluesky account to schedule and publish posts",
      disabled: false,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {platforms.map((platform) => {
        const connectedAccount = connectedAccounts.find(
          (account) => account.platform.toLowerCase() === platform.name.toLowerCase(),
        )
        const isConnected = !!connectedAccount?.connected

        const needsReconnect = isConnected && !!connectedAccount?.needsReconnect

        return (
          <Card key={platform.name} className={needsReconnect ? "border-amber-500 border-2" : isConnected ? "border-primary border-2 shadow-sm" : ""}>
            <CardHeader>
              <div className="flex items-start gap-3">
                {isConnected && connectedAccount?.profileImage ? (
                  <img
                    src={connectedAccount.profileImage}
                    alt={connectedAccount.username}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full border-2 border-primary object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `/${platform.name.toLowerCase() === 'x' ? 'x' : platform.name.toLowerCase()}.webp`;
                      (e.target as HTMLImageElement).classList.add('p-2', 'object-contain');
                      (e.target as HTMLImageElement).classList.remove('object-cover');
                    }}
                  />
                ) : (
                  <div className={isConnected ? "text-primary" : ""}>
                    {getPlatformIcon(platform.name)}
                  </div>
                )}
                <div className="flex flex-col flex-1">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{platform.name}</CardTitle>
                    {needsReconnect && (
                      <Badge className="bg-amber-500 text-black border-0">Reconnect needed</Badge>
                    )}
                    {isConnected && !needsReconnect && (
                      <Badge className="bg-primary text-primary-foreground gap-1 border-0">
                        <CheckCircle2 className="h-3 w-3" />
                        Connected
                      </Badge>
                    )}
                  </div>
                  {isConnected && (
                    <span className="text-sm text-muted-foreground mt-1">
                      @{connectedAccount?.username}
                    </span>
                  )}
                </div>
                {platform.disabled && (
                  <Badge variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-300">
                    Disabled
                  </Badge>
                )}
              </div>
              <CardDescription className="mt-2">{platform.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {needsReconnect && (
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  The sign-in expired. Tap Reconnect to get fresh numbers and keep posting.
                </p>
              )}
              {platform.disabled && (
                <div className="flex items-center gap-2 text-sm text-amber-600">
                  <AlertCircle className="h-4 w-4" />
                  <span>Integration temporarily disabled</span>
                </div>
              )}
            </CardContent>
            <CardFooter className="gap-2 flex-wrap">
              {needsReconnect && (
                <Button onClick={() => handleConnect(platform.name)} disabled={isConnecting === platform.name}>
                  {isConnecting === platform.name ? "Connecting..." : "Reconnect"}
                </Button>
              )}
              {isConnected ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="text-destructive hover:text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Disconnect
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will disconnect your {platform.name} account. Any scheduled posts for this platform will
                        remain but cannot be published automatically.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDisconnect(platform.name)}
                        disabled={isDisconnecting === platform.name}
                      >
                        {isDisconnecting === platform.name ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Disconnecting...
                          </>
                        ) : (
                          "Disconnect"
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : (
                <Button
                  onClick={() => handleConnect(platform.name)}
                  disabled={isConnecting === platform.name || platform.disabled}
                >
                  {isConnecting === platform.name ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      {getPlatformIcon(platform.name)}
                      <span className="ml-2">Login with {platform.name}</span>
                    </>
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
