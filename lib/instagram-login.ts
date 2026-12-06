/**
 * "Instagram API with Instagram Login": the user signs in on Instagram itself,
 * so no Facebook Page is needed. Turned on by INSTAGRAM_LOGIN_APP_ID and
 * INSTAGRAM_LOGIN_APP_SECRET. These are different from the Facebook app values.
 */
import { config } from "@/lib/config"

export const instagramLoginEnabled = () => !!(config.instagram.loginAppId && config.instagram.loginAppSecret)

export const IG_GRAPH = "https://graph.instagram.com"

/** Base URL for publishing, which depends on how the account signed in. */
export const instagramGraphBase = (account: { loginType?: string }) =>
  account.loginType === "instagram" ? `${IG_GRAPH}/v26.0` : `https://graph.facebook.com/v${config.instagram.apiVersion}`

export function instagramLoginUrl(state: string, redirectUri: string) {
  const url = new URL("https://www.instagram.com/oauth/authorize")
  url.searchParams.set("client_id", config.instagram.loginAppId)
  url.searchParams.set("redirect_uri", redirectUri)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("scope", "instagram_business_basic,instagram_business_content_publish")
  url.searchParams.set("enable_fb_login", "false")
  url.searchParams.set("force_reauth", "true")
  url.searchParams.set("state", state)
  return url.toString()
}

const errorText = (data: any) => data?.error_message || data?.error?.message || "Instagram did not accept the sign-in"

/** Trades the one-time code for a 60 day token and reads the profile. */
export async function connectWithInstagramLogin(code: string, redirectUri: string) {
  const shortRes = await fetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: config.instagram.loginAppId,
      client_secret: config.instagram.loginAppSecret,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    }),
    cache: "no-store",
  })
  const shortData: any = await shortRes.json().catch(() => null)
  // The documented shape is { data: [ ... ] }, but a flat object is also returned.
  const shortToken = shortData?.data?.[0]?.access_token || shortData?.access_token
  if (!shortRes.ok || !shortToken) throw new Error(errorText(shortData))

  const longUrl = new URL(`${IG_GRAPH}/access_token`)
  longUrl.searchParams.set("grant_type", "ig_exchange_token")
  longUrl.searchParams.set("client_secret", config.instagram.loginAppSecret)
  longUrl.searchParams.set("access_token", shortToken)
  const longRes = await fetch(longUrl, { cache: "no-store" })
  const longData: any = await longRes.json().catch(() => null)
  if (!longRes.ok || !longData?.access_token) throw new Error(errorText(longData))

  const meUrl = new URL(`${IG_GRAPH}/me`)
  meUrl.searchParams.set("fields", "user_id,username,profile_picture_url,followers_count,media_count")
  meUrl.searchParams.set("access_token", longData.access_token)
  const meRes = await fetch(meUrl, { cache: "no-store" })
  const meData: any = await meRes.json().catch(() => null)
  const me = meData?.data?.[0] || meData
  if (!meRes.ok || !me?.user_id) throw new Error(errorText(meData))

  const now = new Date().toISOString()
  return {
    platform: "instagram",
    loginType: "instagram",
    id: String(me.user_id),
    username: me.username as string,
    profileImage: (me.profile_picture_url as string) || null,
    accessToken: longData.access_token as string,
    refreshToken: null,
    expiresAt: longData.expires_in ? new Date(Date.now() + longData.expires_in * 1000).toISOString() : null,
    tokenRefreshedAt: now,
    connectedAt: now,
    connected: true,
    followers: Number(me.followers_count) || 0,
    posts: Number(me.media_count) || 0,
    syncStatus: "ok",
  }
}
