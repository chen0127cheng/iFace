/**
 * A very small Markdown parser for answers.
 *
 * The web app renders answers with `react-markdown` + `remark-gfm` + syntax highlighting.
 * On Android we only support what interview answers actually use — paragraphs, headings,
 * bold/italic/inline code, bullet & numbered lists, blockquotes, fenced code blocks and
 * horizontal rules — rendered with plain RN components (no WebView, no extra dependency).
 *
 * Block `text` still contains inline Markdown; render it with `<InlineMarkdown>`.
 */

export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string }
  | { type: 'link'; value: string; label: string }

export type Block =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'code'; language: string; code: string }
  | { type: 'rule' }

const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|(?<![*\w])\*[^*\n]+\*(?!\*))/g

export function parseInline(input: string): InlineToken[] {
  const tokens: InlineToken[] = []
  let last = 0
  for (const match of input.matchAll(INLINE_PATTERN)) {
    const start = match.index ?? 0
    if (start > last) tokens.push({ type: 'text', value: input.slice(last, start) })
    const raw = match[0]
    if (raw.startsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) })
    } else if (raw.startsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) })
    } else if (raw.startsWith('[')) {
      const linkMatch = /\[([^\]]+)\]\(([^)]+)\)/.exec(raw)
      tokens.push({ type: 'link', value: linkMatch?.[2] ?? '', label: linkMatch?.[1] ?? raw })
    } else {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) })
    }
    last = start + raw.length
  }
  if (last < input.length) tokens.push({ type: 'text', value: input.slice(last) })
  return tokens
}

export function parseMarkdown(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []

  let paragraph: string[] = []
  let list: { ordered: boolean; items: string[] } | null = null
  let quote: string[] = []
  let code: { language: string; lines: string[] } | null = null

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: 'paragraph', text: paragraph.join('\n') })
      paragraph = []
    }
  }
  const flushList = () => {
    if (list) {
      blocks.push({ type: 'list', ordered: list.ordered, items: list.items })
      list = null
    }
  }
  const flushQuote = () => {
    if (quote.length) {
      blocks.push({ type: 'quote', text: quote.join('\n') })
      quote = []
    }
  }
  const flushAll = () => {
    flushParagraph()
    flushList()
    flushQuote()
  }

  for (const line of lines) {
    const fence = /^```\s*([\w+-]*)\s*$/.exec(line)
    if (code) {
      if (fence) {
        blocks.push({ type: 'code', language: code.language, code: code.lines.join('\n') })
        code = null
      } else {
        code.lines.push(line)
      }
      continue
    }
    if (fence) {
      flushAll()
      code = { language: fence[1] ?? '', lines: [] }
      continue
    }

    if (!line.trim()) {
      flushAll()
      continue
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      flushAll()
      const level = Math.min(heading[1].length, 3) as 1 | 2 | 3
      blocks.push({ type: 'heading', level, text: heading[2].trim() })
      continue
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      flushAll()
      blocks.push({ type: 'rule' })
      continue
    }

    const bullet = /^\s*[-*+]\s+(.*)$/.exec(line)
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line)
    if (bullet || numbered) {
      flushParagraph()
      flushQuote()
      const ordered = Boolean(numbered)
      const text = (bullet?.[1] ?? numbered?.[1] ?? '').trim()
      if (!list || list.ordered !== ordered) {
        flushList()
        list = { ordered, items: [] }
      }
      list.items.push(text)
      continue
    }

    const quoted = /^\s*>\s?(.*)$/.exec(line)
    if (quoted) {
      flushParagraph()
      flushList()
      quote.push(quoted[1])
      continue
    }

    if (list) {
      // Continuation line of the current list item (indented text).
      if (/^\s{2,}/.test(line)) {
        const current = list.items[list.items.length - 1] ?? ''
        list.items[list.items.length - 1] = `${current} ${line.trim()}`
        continue
      }
      flushList()
    }
    if (quote.length) flushQuote()
    paragraph.push(line.trim())
  }

  if (code) blocks.push({ type: 'code', language: code.language, code: code.lines.join('\n') })
  flushAll()
  return blocks
}

/** First paragraph of an answer, used for collapsed previews. */
export function answerPreview(markdown: string, maxChars = 120): string {
  const blocks = parseMarkdown(markdown)
  for (const block of blocks) {
    if (block.type === 'paragraph' || block.type === 'quote') {
      const text = block.text.replace(/[*`#>]/g, '').replace(/\s+/g, ' ').trim()
      if (text) return text.length > maxChars ? `${text.slice(0, maxChars)}…` : text
    }
    if (block.type === 'list' && block.items.length) {
      const text = block.items.join(' / ').replace(/[*`#>]/g, '')
      return text.length > maxChars ? `${text.slice(0, maxChars)}…` : text
    }
  }
  return ''
}
