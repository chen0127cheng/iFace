/**
 * Pure helpers shared by the question list, practice screen and dashboard.
 * Kept free of React/RN imports so they can be unit-tested with plain Jest.
 */
import type { Difficulty, Question, StudyRecordMap, StudyStatus } from '@/types'

export type SortKey = 'default' | 'difficulty-asc' | 'difficulty-desc' | 'module'

export interface Filter {
  modules: string[]
  difficulties: Difficulty[]
  statuses: StudyStatus[]
  search: string
  starredOnly?: boolean
}

export const emptyFilter: Filter = { modules: [], difficulties: [], statuses: [], search: '' }

export function applyFilters(
  questions: readonly Question[],
  filter: Partial<Filter>,
  records: StudyRecordMap,
  flags: Record<string, { starred: boolean }> = {},
  sort: SortKey = 'default',
): Question[] {
  let result = questions as Question[]

  if (filter.modules?.length) {
    const set = new Set(filter.modules)
    result = result.filter((q) => set.has(q.module))
  }
  if (filter.difficulties?.length) {
    const set = new Set(filter.difficulties)
    result = result.filter((q) => set.has(q.difficulty))
  }
  if (filter.statuses?.length) {
    const set = new Set(filter.statuses)
    result = result.filter((q) => set.has(records[q.id]?.status ?? 'unlearned'))
  }
  if (filter.starredOnly) {
    result = result.filter((q) => flags[q.id]?.starred)
  }
  const keyword = filter.search?.trim().toLowerCase()
  if (keyword) {
    result = result.filter(
      (q) =>
        q.question.toLowerCase().includes(keyword) ||
        q.tags.some((t) => t.toLowerCase().includes(keyword)) ||
        q.module.toLowerCase().includes(keyword),
    )
  }

  switch (sort) {
    case 'difficulty-asc':
      return [...result].sort((a, b) => a.difficulty - b.difficulty)
    case 'difficulty-desc':
      return [...result].sort((a, b) => b.difficulty - a.difficulty)
    case 'module':
      return [...result].sort((a, b) => a.module.localeCompare(b.module))
    default:
      return result
  }
}

/** Deterministic shuffle so a practice session survives a re-render. */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const out = [...items]
  let s = seed || 1
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    const j = s % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export interface ModuleStat {
  module: string
  total: number
  mastered: number
  review: number
}

/** Per-module progress, in the same order modules first appear in the bank. */
export function moduleStats(
  questions: readonly Question[],
  records: StudyRecordMap,
): ModuleStat[] {
  const map = new Map<string, ModuleStat>()
  for (const q of questions) {
    let stat = map.get(q.module)
    if (!stat) {
      stat = { module: q.module, total: 0, mastered: 0, review: 0 }
      map.set(q.module, stat)
    }
    stat.total += 1
    const status = records[q.id]?.status
    if (status === 'mastered') stat.mastered += 1
    else if (status === 'review') stat.review += 1
  }
  return [...map.values()]
}

/** The question text with its Markdown markers stripped, for compact list rows. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' [代码] ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_~#>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
