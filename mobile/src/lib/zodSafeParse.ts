/**
 * Minimal replacement for the parts of `zod` the question schema uses.
 *
 * The web app validates imported question JSON with zod. Metro ships zod v4's ESM sources,
 * which need the `export * as ns` transform and break the React Native bundle, so the app
 * keeps its own tiny validator with the exact same rules and error-message format.
 */

export interface Issue {
  path: (string | number)[]
  message: string
}

export type ParseResult<T> = { success: true; data: T } | { success: false; error: { issues: Issue[] } }

function fail(path: (string | number)[], message: string): ParseResult<never> {
  return { success: false, error: { issues: [{ path, message }] } }
}

function parseString(value: unknown, path: (string | number)[], min = 0): ParseResult<string> {
  if (typeof value !== 'string') return fail(path, 'Invalid input: expected string')
  if (value.length < min) return fail(path, `Too small: expected string to have >=${min} characters`)
  return { success: true, data: value }
}

export interface QuestionLike {
  id: string
  module: string
  difficulty: 1 | 2 | 3
  question: string
  answer: string
  tags: string[]
  source?: string
}

/** Validation rules copied 1:1 from `src/data/schema.ts` in the web app. */
export function parseQuestion(value: unknown): ParseResult<QuestionLike> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return fail([], 'Invalid input: expected object')
  }
  const record = value as Record<string, unknown>

  const id = parseString(record.id, ['id'], 1)
  if (!id.success) return id
  const module = parseString(record.module, ['module'], 1)
  if (!module.success) return module
  const question = parseString(record.question, ['question'], 1)
  if (!question.success) return question
  const answer = parseString(record.answer, ['answer'], 1)
  if (!answer.success) return answer

  const difficulty = record.difficulty
  if (difficulty !== 1 && difficulty !== 2 && difficulty !== 3) {
    return fail(['difficulty'], 'Invalid input')
  }

  if (!Array.isArray(record.tags)) return fail(['tags'], 'Invalid input: expected array')
  const tags: string[] = []
  for (let i = 0; i < record.tags.length; i++) {
    const tag = parseString(record.tags[i], ['tags', i])
    if (!tag.success) return tag
    tags.push(tag.data)
  }

  let source: string | undefined
  if (record.source !== undefined) {
    const parsed = parseString(record.source, ['source'])
    if (!parsed.success) return parsed
    source = parsed.data
  }

  return {
    success: true,
    data: {
      id: id.data,
      module: module.data,
      difficulty,
      question: question.data,
      answer: answer.data,
      tags,
      ...(source === undefined ? {} : { source }),
    },
  }
}
