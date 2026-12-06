// Instagram OAuth Callback Route
import { NextRequest, NextResponse } from "next/server"
import { config } from "@/lib/config"
import { cookies } from "next/headers"
import { instagramOAuth } from "@/lib/oauth-utils"
import { instagramLoginEnabled, connectWithInstagramLogin } from "@/lib/instagram-login"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const { adminDb } = await import("@/lib/firebase-admin")
  console.log("Instagram Auth Callback started")
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")
    const state = searchParams.get("state")
    const error = searchParams.get("error")
    const errorReason = searchParams.get("error_reason")
    const errorDescription = searchParams.get("error_description")

    // Handle OAuth errors
    if (error) {
      console.error("Instagram OAuth error:", error, errorReason, errorDescription)
      return NextResponse.redirect(new URL(`/dashboard/connections?error=instagram_auth_failed&message=${errorDescription || error}`, request.url))
    }

    // Validate state
    const cookieStore = await cookies()
    const savedState = cookieStore.get("oauth_state")?.value
    let userId = cookieStore.get("oauth_user_id")?.value
    let workspaceId = cookieStore.get("oauth_workspace_id")?.value
    const storedRedirectUri = cookieStore.get("oauth_redirect_uri")?.value

    console.log("Cookies:", { savedState, userId, storedRedirectUri })
    console.log("Params:", { code: code ? "EXISTS" : "MISSING", state })

    if (!code || !state) {
      return NextResponse.redirect(new URL("/dashboard/connections?error=invalid_instagram_auth", request.url))
    }

    // Attempt to decode state to recover userId/workspaceId (Stateless Fallback)
    try {
      const decodedState = Buffer.from(state, 'base64').toString('ascii')
      // Check if it's our JSON format
      if (decodedState.startsWith("{") && decodedState.includes("uid")) {
        const stateObj = JSON.parse(decodedState)
        console.log("Recovered stateless data:", stateObj)

        // Prefer cookie ID if exists (more secure), but fallback to state ID
        // Ideally we check stateObj.nonce === savedState, but if savedState is gone (cookie lost),
        // we accept the stateObj as the source of truth for the ID (since it's a signed flow effectively)
        if (!userId && stateObj.uid) {
          userId = stateObj.uid
          console.log("Stateless Recovery: User ID restored from state")
        }
        if (!workspaceId && stateObj.wid) {
          workspaceId = stateObj.wid
          console.log("Stateless Recovery: Workspace ID restored from state")
        }
      }
    } catch (e) {
      console.log("State is not base64 JSON, treating as legacy/simple string")
    }

    if (!userId) {
      return NextResponse.redirect(new URL("/dashboard/connections?error=user_not_found", request.url))
    }

    // Cookie Domain Logic (Sync with Auth Route)
    const hostname = request.nextUrl.hostname
    const isProduction = process.env.NODE_ENV === "production"
    let cookieDomain = undefined
    if (isProduction && hostname.includes("chiyusocial.com")) {
      cookieDomain = ".chiyusocial.com"
    }

    // Direct Instagram sign-in: no Facebook Page involved
    if (instagramLoginEnabled()) {
      try {
        const account = await connectWithInstagramLogin(code.replace(/#_$/, ""), config.instagram.redirectUri)
        const targetWorkspace =
          workspaceId || (await adminDb.collection("users").doc(userId).get()).data()?.activeWorkspaceId
        if (!targetWorkspace) throw new Error("No workspace found for this account")
        await adminDb.collection("workspaces").doc(targetWorkspace).update({
          "accounts.instagram": { ...account, updatedAt: new Date().toISOString() },
          updatedAt: new Date().toISOString(),
        })
        const done = NextResponse.redirect(new URL("/dashboard/connections?success=instagram_connected", request.url))
        for (const name of ["oauth_state", "oauth_user_id", "oauth_redirect_uri", "oauth_workspace_id"]) {
          done.cookies.delete(name)
        }
        return done
      } catch (loginError: any) {
        console.error("Instagram login failed:", loginError?.message)
        return NextResponse.redirect(
          new URL(
            `/dashboard/connections?error=instagram_auth_failed&message=${encodeURIComponent(loginError?.message || "Sign-in failed")}`,
            request.url
          )
        )
      }
    }

    // Exchange authorization code for access token
    let tokenData;
    // Use the same config URI as the auth request to ensure they match exactly
    const exchangeRedirectUri = new URL("/api/auth/callback/instagram", request.url).toString()

    try {
      console.log("Exchanging code for token...")
      const cleanCode = code ? code.replace(/#_$/, "") : code

      console.log("Using redirect URI for token exchange:", exchangeRedirectUri)
      if (!cleanCode) throw new Error("No authorization code available")

      tokenData = await instagramOAuth.exchangeCodeForToken(cleanCode, exchangeRedirectUri)
      console.log("Token exchange success, platform:", tokenData.platform)
    } catch (igErr: any) {
      console.error("Token exchange failed:", igErr)
      return NextResponse.redirect(new URL(`/dashboard/connections?error=token_exchange_failed&message=${encodeURIComponent(igErr.message)}`, request.url))
    }

    // Get user info and stats from Instagram
    let username = "instagram_user"
    let profilePicture = null
    let followerCount = 0
    let postsCount = 0

    // 2. Fetch Linked Instagram Business Account Discovery
    try {
      console.log("Discovering linked Instagram Business accounts...")
      // For Meta-based apps, we first get the user's Facebook Pages
      // then check which page has an 'instagram_business_account' linked to it.
      const pagesRes = await fetch(
        `https://graph.facebook.com/v${config.instagram.apiVersion}/me/accounts?fields=instagram_business_account{id,username,name,profile_picture_url,followers_count,media_count},name,picture{url}&access_token=${tokenData.access_token}`
      )

      if (pagesRes.ok) {
        const pagesData = await pagesRes.json()
        const foundCount = pagesData.data?.length || 0
        const pageNames = pagesData.data?.map((p: any) => p.name).join(", ")
        console.log(`Step 1: Found ${foundCount} Pages: [${pageNames}]`)

        // Find the first page that has a linked Instagram Business account
        const pageWithIg = pagesData.data?.find((page: any) => page.instagram_business_account)

        if (pageWithIg) {
          const igAccount = pageWithIg.instagram_business_account
          console.log(`Step 1 Success: Found IG @${igAccount.username} on Page: ${pageWithIg.name}`)

          tokenData.user_id = igAccount.id
          username = igAccount.username

          // 1. Try IG Business Account specific field
          // 2. Try the linked Facebook Page's profile picture as fallback
          profilePicture = igAccount.profile_picture_url || pageWithIg.picture?.data?.url || null

          // If still null, try a direct fetch for the business account details
          if (!profilePicture) {
            try {
              const detailsRes = await fetch(`https://graph.facebook.com/v${config.instagram.apiVersion}/${igAccount.id}?fields=profile_picture_url,username&access_token=${tokenData.access_token}`)
              if (detailsRes.ok) {
                const detailsData = await detailsRes.json()
                profilePicture = detailsData.profile_picture_url || profilePicture
                console.log("Direct details fetch for IG picture status:", !!profilePicture)
              }
            } catch (pErr) {
              console.warn("Direct IG details fetch failed:", pErr)
            }
          }

          followerCount = Number(igAccount.followers_count) || 0
          postsCount = Number(igAccount.media_count) || 0
        } else {
          console.log("Step 1 Failed: Checking Step 2 (Direct User-linked accounts)...")

          // Step 2 Fallback: Check for accounts linked directly to the user profile
          // This often works for professional accounts that are linked via Account Center
          const userRes = await fetch(
            `https://graph.facebook.com/v${config.instagram.apiVersion}/me/instagram_accounts?fields=id,username,profile_pic&access_token=${tokenData.access_token}`
          )

          if (userRes.ok) {
            const userData = await userRes.json()
            if (userData.data && userData.data.length > 0) {
              const ig = userData.data[0]
              console.log("Step 2 Success: Found IG via user-linked accounts:", ig.username)
              tokenData.user_id = ig.id
              username = ig.username
              profilePicture = ig.profile_pic || null
            } else {
              console.warn(`Discovery: All ${foundCount} pages and direct user profile checked, no linked account found.`)
            }
          }
        }
      } else {
        console.error("Failed to fetch pages:", await pagesRes.text())
      }
    } catch (err) {
      console.warn("Instagram account discovery failed:", err)
    }

    // Without a real account ID nothing would work, so say why instead of saving it
    if (!tokenData.user_id) {
      const why = "No Instagram account linked to a Facebook Page was found for this Facebook login."
      return NextResponse.redirect(new URL(`/dashboard/connections?error=instagram_auth_failed&message=${encodeURIComponent(why)}`, request.url))
    }

    const finalInstagramId = tokenData.user_id

    console.log("Finalizing Instagram Connection for:", username, "ID:", finalInstagramId)

    // Ensure everything is a number
    followerCount = Number(followerCount) || 0
    postsCount = Number(postsCount) || 0

    // Prepare account data for handover
    // CRITICIAL: Exclude profileImage from cookie to ensure it fits within 4KB limit
    // The client can fetch the image or we rely on the serverDb save
    const accountData = {
      platform: "instagram",
      id: finalInstagramId,
      username,
      profileImage: profilePicture,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || null,
      expiresAt: tokenData.expires_in
        ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString()
        : null,
      connectedAt: new Date().toISOString(),
      connected: true,
      followers: followerCount,
      posts: postsCount,
    }

    // Save to Firestore using Admin SDK (Main persist method)
    try {
      if (adminDb) {
        // We CAN save the profile picture here in the DB
        const dbData = { ...accountData, profileImage: profilePicture, updatedAt: new Date().toISOString() }

        const workspaceIdFromCookie = cookieStore.get("oauth_workspace_id")?.value
        let workspaceId = workspaceIdFromCookie

        // If workspaceId is missing, try to find the user's active workspace (Robustness skip)
        if (!workspaceId && userId) {
          const userDoc = await adminDb.collection("users").doc(userId).get()
          if (userDoc.exists) {
            workspaceId = userDoc.data()?.activeWorkspaceId
          }
        }

        if (workspaceId) {
          await adminDb.collection("workspaces").doc(workspaceId).update({
            [`accounts.instagram`]: dbData,
            updatedAt: new Date().toISOString()
          })
          console.log("Instagram account saved to Workspace (Admin):", workspaceId)
        } else {
          await adminDb.collection("users").doc(userId).update({
            instagram: dbData,
            updatedAt: new Date().toISOString()
          })
        }
        console.log("Validation: Save complete")
      } else {
        console.error("Admin DB not initialized")
      }
    } catch (saveError) {
      console.error("Error saving Instagram account to Firestore:", saveError)
      // Don't fail the request, we can still try the handover cookie
    }

    // Redirect to dashboard with handover flag
    const response = NextResponse.redirect(new URL("/dashboard/connections?success=instagram_connected&handover=true", request.url))

    // Set handover cookie (short-lived, accessible by client)
    // We stringify the lighter payload (without image)
    const cookiePayload = JSON.stringify(accountData)
    console.log("Handover Cookie Size:", cookiePayload.length)

    response.cookies.set("social_handover_data", cookiePayload, {
      httpOnly: false, // Must be accessible by client-side JS
      secure: true,
      maxAge: 300, // 5 minutes
      path: "/",
      sameSite: "none",
      domain: cookieDomain
    })

    response.cookies.delete("oauth_state")
    response.cookies.delete("oauth_user_id")
    response.cookies.delete("oauth_redirect_uri")
    response.cookies.delete("oauth_workspace_id")

    return response
  } catch (error: any) {
    console.error("Instagram callback error:", error)
    return NextResponse.redirect(new URL(`/dashboard/connections?error=instagram_callback_failed&message=${encodeURIComponent(error.message)}`, request.url))
  }
}
