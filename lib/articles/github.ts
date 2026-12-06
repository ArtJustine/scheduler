/** Minimal GitHub contents API client. The token comes from GITHUB_PUBLISH_TOKEN (fine-grained, contents read/write). */

const API = "https://api.github.com"

function headers() {
  const token = process.env.GITHUB_PUBLISH_TOKEN
  if (!token) throw new Error("GITHUB_PUBLISH_TOKEN is not set")
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "chiyu-social",
  }
}

async function gh(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, { ...init, headers: { ...headers(), ...(init.headers || {}) }, cache: "no-store", signal: AbortSignal.timeout(20000) })
  const data = await res.json().catch(() => null)
  return { res, data }
}

export async function readFile(repo: string, path: string, branch: string) {
  const { res, data } = await gh(`/repos/${repo}/contents/${path}?ref=${encodeURIComponent(branch)}`)
  if (!res.ok) throw new Error(`GitHub read failed (${res.status}): ${data?.message || "unknown"}`)

  let content: string
  if (data.content && data.encoding === "base64") {
    content = Buffer.from(data.content, "base64").toString("utf8")
  } else {
    // Files over 1 MB come back without content, so read the blob instead
    const blob = await gh(`/repos/${repo}/git/blobs/${data.sha}`)
    if (!blob.res.ok) throw new Error(`GitHub blob read failed (${blob.res.status})`)
    content = Buffer.from(blob.data.content, "base64").toString("utf8")
  }
  return { content, sha: data.sha as string }
}

export async function writeFile(repo: string, path: string, branch: string, content: string, sha: string, message: string) {
  const { res, data } = await gh(`/repos/${repo}/contents/${path}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: Buffer.from(content, "utf8").toString("base64"), sha, branch }),
  })
  if (res.status === 409 || res.status === 422) return { conflict: true as const }
  if (!res.ok) throw new Error(`GitHub write failed (${res.status}): ${data?.message || "unknown"}`)
  return { conflict: false as const, commitUrl: data.commit?.html_url as string }
}
