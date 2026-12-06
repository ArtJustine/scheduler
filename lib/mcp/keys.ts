import { createHash, randomBytes } from "crypto"
import { adminDb } from "@/lib/firebase-admin"

export type McpScope = "read" | "write"

export const MCP_KEY_PREFIX = "chiyu_mcp_"
export const MAX_KEYS_PER_USER = 5

/** Keys are 256 bits of randomness, so a plain SHA-256 is enough. Only the hash is stored. */
export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex")

export function generateKey() {
  const key = MCP_KEY_PREFIX + randomBytes(32).toString("base64url")
  return { key, hash: hashKey(key), preview: key.slice(0, MCP_KEY_PREFIX.length + 4) }
}

export type VerifiedKey = { uid: string; scope: McpScope; keyId: string }

/** Looks up a key from the Authorization header. Returns null for anything unknown or revoked. */
export async function verifyKey(rawKey: string | undefined): Promise<VerifiedKey | null> {
  if (!rawKey || !rawKey.startsWith(MCP_KEY_PREFIX) || rawKey.length > 200) return null

  const hash = hashKey(rawKey)
  const ref = adminDb.collection("mcpKeys").doc(hash)
  const snap = await ref.get()
  const data = snap.data()
  if (!snap.exists || !data?.uid) return null

  // Only touch the doc once an hour so every tool call isn't a write
  const last = data.lastUsedAt ? new Date(data.lastUsedAt).getTime() : 0
  if (Date.now() - last > 60 * 60 * 1000) {
    ref.update({ lastUsedAt: new Date().toISOString() }).catch(() => {})
  }

  return { uid: data.uid, scope: data.scope === "write" ? "write" : "read", keyId: hash }
}
