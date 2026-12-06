import type { ReactNode } from "react"

// Small markdown renderer for blog bodies. Server component, no client JS.
// Supports: ## and ### headings, paragraphs, bullet lists, numbered lists, nested lists,
// task lists (- [ ]), > quotes, **bold**, *italic*, `code`, [links](url).

const INLINE =
  /(`[^`]+`)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(?=\S)(.+?)(?<=\S)\*\*|\*(?=[^\s*])([^*]+?)(?<=\S)\*/

function isInternal(href: string) {
  return href.startsWith("/") || href.startsWith("#") || /^https?:\/\/(www\.)?chiyusocial\.com/i.test(href)
}

function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = []
  let rest = text
  let n = 0
  while (rest.length) {
    const m = INLINE.exec(rest)
    if (!m) {
      out.push(rest)
      break
    }
    if (m.index > 0) out.push(rest.slice(0, m.index))
    const key = `${keyPrefix}-${n++}`
    if (m[1]) {
      out.push(
        <code key={key} className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">
          {m[1].slice(1, -1)}
        </code>
      )
    } else if (m[2] !== undefined) {
      const href = m[3]
      out.push(
        isInternal(href) ? (
          <a key={key} href={href} className="text-primary underline-offset-4 hover:underline">
            {inline(m[2], key)}
          </a>
        ) : (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline-offset-4 hover:underline"
          >
            {inline(m[2], key)}
          </a>
        )
      )
    } else if (m[4] !== undefined) {
      out.push(
        <strong key={key} className="font-semibold text-foreground">
          {inline(m[4], key)}
        </strong>
      )
    } else if (m[5] !== undefined) {
      out.push(<em key={key}>{inline(m[5], key)}</em>)
    }
    rest = rest.slice(m.index + m[0].length)
  }
  return out
}

export function plainText(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .trim()
}

export function headingId(text: string): string {
  return plainText(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
}

type ListItem = { text: string; children: ListNode[] }
type ListNode = { ordered: boolean; items: ListItem[] }

const LIST_RE = /^(\s*)([*-]|\d+\.)\s+(.*)$/

function nextNonBlank(lines: string[], i: number): number {
  while (i < lines.length && lines[i].trim() === "") i++
  return i
}

function parseList(lines: string[], start: number, indent: number): { node: ListNode; next: number } {
  const first = LIST_RE.exec(lines[start])!
  const ordered = /\d/.test(first[2])
  const node: ListNode = { ordered, items: [] }
  let i = start

  while (true) {
    const j = nextNonBlank(lines, i)
    if (j >= lines.length) break
    const m = LIST_RE.exec(lines[j])
    if (!m) break
    const ind = m[1].length
    if (ind !== indent) break
    if (/\d/.test(m[2]) !== ordered) break

    const item: ListItem = { text: m[3], children: [] }
    i = j + 1

    // Nested lists sit right under the item and are indented deeper
    while (true) {
      const k = nextNonBlank(lines, i)
      if (k >= lines.length) break
      const nm = LIST_RE.exec(lines[k])
      if (!nm || nm[1].length <= indent) break
      const sub = parseList(lines, k, nm[1].length)
      item.children.push(sub.node)
      i = sub.next
    }
    node.items.push(item)
  }
  return { node, next: i }
}

function renderList(node: ListNode, key: string): ReactNode {
  const Tag = node.ordered ? "ol" : "ul"
  const cls = node.ordered
    ? "list-decimal pl-6 my-5 space-y-2 marker:text-muted-foreground"
    : "list-disc pl-6 my-5 space-y-2 marker:text-muted-foreground"
  return (
    <Tag key={key} className={cls}>
      {node.items.map((item, idx) => {
        const task = /^\[( |x|X)\]\s+(.*)$/.exec(item.text)
        const k = `${key}-${idx}`
        return (
          <li key={k} className={task ? "list-none -ml-6 flex items-start gap-2" : "pl-1"}>
            {task && (
              <input
                type="checkbox"
                disabled
                defaultChecked={task[1].toLowerCase() === "x"}
                className="mt-1.5 h-4 w-4 shrink-0"
                aria-label="checklist item"
              />
            )}
            <span>
              {inline(task ? task[2] : item.text, k)}
              {item.children.map((c, ci) => renderList(c, `${k}-c${ci}`))}
            </span>
          </li>
        )
      })}
    </Tag>
  )
}

export function BlogMarkdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n")
  const blocks: ReactNode[] = []
  let i = 0
  let b = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (trimmed === "") {
      i++
      continue
    }

    const h = /^(#{2,3})\s+(.*)$/.exec(trimmed)
    if (h) {
      const text = h[2]
      const id = headingId(text)
      if (h[1] === "##") {
        blocks.push(
          <h2 key={`b${b++}`} id={id} className="text-3xl font-bold tracking-tight mt-12 mb-5 scroll-mt-28">
            {inline(text, `b${b}`)}
          </h2>
        )
      } else {
        blocks.push(
          <h3 key={`b${b++}`} id={id} className="text-2xl font-bold tracking-tight mt-10 mb-4 scroll-mt-28">
            {inline(text, `b${b}`)}
          </h3>
        )
      }
      i++
      continue
    }

    if (trimmed.startsWith(">")) {
      const quote: string[] = []
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quote.push(lines[i].trim().replace(/^>\s?/, ""))
        i++
      }
      blocks.push(
        <blockquote key={`b${b++}`} className="my-8 border-l-4 border-primary/40 pl-5 italic text-muted-foreground">
          {inline(quote.join(" "), `b${b}`)}
        </blockquote>
      )
      continue
    }

    const lm = LIST_RE.exec(line)
    if (lm) {
      const { node, next } = parseList(lines, i, lm[1].length)
      blocks.push(renderList(node, `b${b++}`))
      i = next
      continue
    }

    // Paragraph: runs until a blank line or the start of another block
    const para: string[] = []
    while (i < lines.length) {
      const l = lines[i]
      const t = l.trim()
      if (t === "" || /^#{2,3}\s/.test(t) || t.startsWith(">") || LIST_RE.test(l)) break
      para.push(t)
      i++
    }
    blocks.push(
      <p key={`b${b++}`} className="my-5 leading-relaxed">
        {inline(para.join(" "), `b${b}`)}
      </p>
    )
  }

  return <div className="text-lg text-foreground/90">{blocks}</div>
}
