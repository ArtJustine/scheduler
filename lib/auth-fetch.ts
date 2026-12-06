import { firebaseAuth } from "@/lib/firebase-client"

/** fetch() that attaches the signed-in user's Firebase ID token. */
export async function authFetch(url: string, init: RequestInit = {}) {
  const token = await firebaseAuth?.currentUser?.getIdToken()
  const headers = new Headers(init.headers)
  if (token) headers.set("Authorization", `Bearer ${token}`)
  return fetch(url, { ...init, headers })
}
