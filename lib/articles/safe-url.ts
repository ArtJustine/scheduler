import { lookup } from "dns/promises"
import { isIP } from "net"

/** Blocks addresses a server should never call on a user's behalf (localhost, private networks, cloud metadata). */
function isPrivateIp(ip: string): boolean {
  if (ip.includes(":")) {
    const l = ip.toLowerCase()
    if (l === "::1" || l === "::") return true
    if (l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe8") || l.startsWith("fe9") || l.startsWith("fea") || l.startsWith("feb")) return true
    if (l.startsWith("::ffff:")) return isPrivateIp(l.slice(7))
    return false
  }
  const [a, b] = ip.split(".").map(Number)
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  )
}

/** Returns a clean https origin (no path, no query) or throws a readable error. */
export async function safeOrigin(input: string): Promise<string> {
  let u: URL
  try {
    u = new URL(/^https?:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`)
  } catch {
    throw new Error("That does not look like a website address.")
  }
  if (u.protocol !== "https:") throw new Error("The site must use https.")
  if (u.username || u.password) throw new Error("Do not put a username or password in the address.")
  if (u.port && u.port !== "443") throw new Error("Use the normal https address without a port.")
  const host = u.hostname.toLowerCase()
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || !host.includes(".")) {
    throw new Error("That address is not a public website.")
  }
  if (isIP(host)) throw new Error("Use the site's domain name, not an IP address.")

  const addrs = await lookup(host, { all: true }).catch(() => [])
  if (!addrs.length) throw new Error(`Could not find ${host}. Check the address.`)
  if (addrs.some((a) => isPrivateIp(a.address))) throw new Error("That address is not a public website.")
  return u.origin
}

/** fetch for user supplied sites: short timeout, never follows redirects (so it cannot be bounced to an internal host). */
export async function siteFetch(url: string, init: RequestInit = {}) {
  const res = await fetch(url, { ...init, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(20000) })
  if (res.status >= 300 && res.status < 400) {
    const to = res.headers.get("location") || "another address"
    throw new Error(`The site redirects to ${to}. Use that exact address instead.`)
  }
  return res
}
