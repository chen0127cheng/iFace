/**
 * Question JSON validation — same API, rules and error messages as the web app's
 * `src/data/schema.ts`, implemented without zod (see `parseQuestion` for why).
 */
import { parseQuestion, type QuestionLike } from './zodSafeParse'

export type ValidatedQuestion = QuestionLike

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stableHash(value: string): string {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

export function normalizeQuestionsForImport(data: unknown): unknown {
  if (!Array.isArray(data)) return data

  return data.map((item, index) => {
    if (!isRecord(item)) return item

    const next: Record<string, unknown> = { ...item }
    const id = typeof next.id === 'string' ? next.id.trim() : ''
    if (id) {
      next.id = id
    } else {
      const seed = [
        typeof next.module === 'string' ? next.module : '',
        typeof next.question === 'string' ? next.question : '',
        typeof next.answer === 'string' ? next.answer : '',
        String(index + 1),
      ].join('\n')
      next.id = `auto-${index + 1}-${stableHash(seed)}`
    }

    if (next.tags === undefined) next.tags = []

    return next
  })
}

export function validateQuestions(data: unknown): {
  valid: ValidatedQuestion[]
  errors: { index: number; message: string }[]
} {
  if (!Array.isArray(data)) {
    return { valid: [], errors: [{ index: -1, message: '顶层数据必须是数组' }] }
  }

  const valid: ValidatedQuestion[] = []
  const errors: { index: number; message: string }[] = []

  for (let i = 0; i < data.length; i++) {
    const result = parseQuestion(data[i])
    if (result.success) {
      valid.push(result.data)
    } else {
      errors.push({
        index: i,
        message: result.error.issues
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join('; '),
      })
    }
  }

  return { valid, errors }
}
