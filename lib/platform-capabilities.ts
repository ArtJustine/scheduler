// One place that says what each platform can post.
// Used by the create page, the publisher guard, and the MCP tools.
// Only mark something true if Chiyu can actually publish it today.

export type ContentKind = "text" | "image" | "video" | "article"

export interface PlatformCapability {
  label: string
  kinds: ContentKind[] // what the platform accepts
  requiresMedia: boolean // text only posts are not allowed
  maxImages: number // 0 if images are not supported
  maxVideos: number // 0 if video is not supported
  mixMedia: boolean // can one post hold images and a video together
  maxText: number
  note: string
}

export const PLATFORM_CAPABILITIES: Record<string, PlatformCapability> = {
  linkedin: {
    label: "LinkedIn",
    kinds: ["text", "image", "video", "article"],
    requiresMedia: false,
    maxImages: 1,
    maxVideos: 1,
    mixMedia: false,
    maxText: 3000,
    note: "Text, one image, one video, or an article link.",
  },
  threads: {
    label: "Threads",
    kinds: ["text", "image", "video"],
    requiresMedia: false,
    maxImages: 1,
    maxVideos: 1,
    mixMedia: false,
    maxText: 500,
    note: "Text, one image, or one video. Max 500 characters.",
  },
  facebook: {
    label: "Facebook",
    kinds: ["text", "image", "video"],
    requiresMedia: false,
    maxImages: 1,
    maxVideos: 1,
    mixMedia: false,
    maxText: 63206,
    note: "Text, one image, or one video.",
  },
  bluesky: {
    label: "Bluesky",
    kinds: ["text", "image", "video"],
    requiresMedia: false,
    maxImages: 1,
    maxVideos: 1,
    mixMedia: false,
    maxText: 300,
    note: "Text, an image, or a video. Max 300 characters.",
  },
  instagram: {
    label: "Instagram",
    kinds: ["image", "video"],
    requiresMedia: true,
    maxImages: 1,
    maxVideos: 1,
    mixMedia: false,
    maxText: 2200,
    note: "Needs an image or a video (video posts as a Reel). No text-only posts.",
  },
  tiktok: {
    label: "TikTok",
    kinds: ["video"],
    requiresMedia: true,
    maxImages: 0,
    maxVideos: 1,
    mixMedia: false,
    maxText: 2200,
    note: "Video only.",
  },
  pinterest: {
    label: "Pinterest",
    kinds: ["image", "video"],
    requiresMedia: true,
    maxImages: 1,
    maxVideos: 1,
    mixMedia: false,
    maxText: 500,
    note: "Needs an image or a video. No text-only pins.",
  },
  youtube: {
    label: "YouTube",
    kinds: ["video", "text"],
    requiresMedia: false,
    maxImages: 0,
    maxVideos: 1,
    mixMedia: false,
    maxText: 5000,
    note: "Video or Short. Community text posts are a separate type.",
  },
}

export interface PostShape {
  platforms: string[]
  text?: string
  imageCount: number
  videoCount: number
  linkUrl?: string | null // set when the post is an article link
  youtubePostType?: "video" | "short" | "community" | string | null
}

export function kindOf(p: PostShape): ContentKind {
  if (p.videoCount > 0) return "video"
  if (p.imageCount > 0) return "image"
  if (p.linkUrl) return "article"
  return "text"
}

// Returns a list of plain-language problems. Empty list means good to go.
export function validatePost(p: PostShape): string[] {
  const errors: string[] = []
  const text = p.text || ""
  const kind = kindOf(p)

  for (const id of p.platforms) {
    const cap = PLATFORM_CAPABILITIES[id]
    if (!cap) continue
    const name = cap.label

    if (id === "youtube" && p.youtubePostType === "community") {
      if (p.videoCount > 0) errors.push("YouTube community posts can't hold a video.")
      continue
    }

    if (p.imageCount > 0 && p.videoCount > 0 && !cap.mixMedia) {
      errors.push(`${name} can't mix images and a video in one post.`)
      continue
    }
    if (!cap.kinds.includes(kind)) {
      const allowed = cap.kinds.join(", ")
      errors.push(`${name} doesn't take ${kind} posts. It supports: ${allowed}.`)
      continue
    }
    if (cap.requiresMedia && p.imageCount + p.videoCount === 0) {
      errors.push(`${name} needs ${cap.kinds.join(" or ")} media.`)
    }
    if (id === "youtube" && p.youtubePostType !== "community" && p.videoCount === 0) {
      errors.push("YouTube video and Shorts posts need a video file.")
    }
    if (p.imageCount > cap.maxImages && cap.maxImages > 0) {
      errors.push(`${name} takes ${cap.maxImages} image${cap.maxImages > 1 ? "s" : ""} per post.`)
    }
    if (p.videoCount > cap.maxVideos && cap.maxVideos > 0) {
      errors.push(`${name} takes ${cap.maxVideos} video per post.`)
    }
    if (text.length > cap.maxText) {
      errors.push(`${name} text is ${text.length} characters. Max is ${cap.maxText}.`)
    }
  }
  return errors
}

// Which kinds are available when several platforms are picked together.
export function sharedKinds(platforms: string[]): ContentKind[] {
  const caps = platforms.map((p) => PLATFORM_CAPABILITIES[p]).filter(Boolean)
  if (!caps.length) return ["text", "image", "video", "article"]
  return (["text", "image", "video", "article"] as ContentKind[]).filter((k) => caps.every((c) => c.kinds.includes(k)))
}

export function countMedia(urls: string[], mediaType?: string | null) {
  const isVideo = mediaType === "video" || (!mediaType && urls.some((u) => /\.(mp4|mov|webm|avi|wmv)(\?|$)/i.test(u)))
  return isVideo ? { imageCount: 0, videoCount: urls.length ? 1 : 0 } : { imageCount: urls.length, videoCount: 0 }
}
