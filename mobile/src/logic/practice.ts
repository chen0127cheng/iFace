/**
 * Practice helpers — choosing today's special ("每日推荐") questions and building the
 * id list a practice session runs over. Mirrors the ordering rules of the web app's
 * `getDailyRecommendations`: questions marked "待复习" come first (most overdue first),
 * then questions that were never studied.
 */
import { dueRecords, isDueForReview } from '@/logic/studyLogic'
import { shuffle } from '@/logic/questions'
import type { PracticeMode, Question, StudyRecordMap } from '@/types'
import { toDateKey } from '@/logic/date'

export interface DailyPick {
  date: string
  ids: string[]
}

/** Deterministic per day so the list does not change while the user studies. */
function seedFromDate(date: string): number {
  let hash = 0
  for (let i = 0; i < date.length; i++) hash = (hash * 31 + date.charCodeAt(i)) | 0
  return hash || 7
}

export function buildDailyIds(
  allIds: readonly string[],
  records: StudyRecordMap,
  count = 10,
): string[] {
  const allIdSet = new Set(allIds)
  const due = dueRecords(records, Date.now())
    .map((record) => record.questionId)
    .filter((id) => allIdSet.has(id))
  const unlearned = allIds.filter((id) => !records[id] || records[id].status === 'unlearned')

  const result: string[] = []
  const seen = new Set<string>()
  for (const id of [...due, ...unlearned]) {
    if (result.length >= count) break
    if (seen.has(id)) continue
    seen.add(id)
    result.push(id)
  }
  // Brand-new users have nothing unlearned behind: fall back to a mixed sample.
  if (result.length === 0) return shuffle(allIds, seedFromDate(toDateKey())).slice(0, count)
  return result
}

export function buildPracticeIds(
  questions: readonly Question[],
  records: StudyRecordMap,
  flags: Record<string, { starred: boolean }>,
  options: {
    mode: PracticeMode
    modules?: string[]
    difficulty?: 1 | 2 | 3 | null
    seed?: number
  },
): string[] {
  const { mode, modules, difficulty, seed = Date.now() } = options
  let pool = questions as Question[]
  if (modules?.length) {
    const set = new Set(modules)
    pool = pool.filter((q) => set.has(q.module))
  }
  if (difficulty) pool = pool.filter((q) => q.difficulty === difficulty)

  switch (mode) {
    case 'new':
      pool = pool.filter((q) => (records[q.id]?.status ?? 'unlearned') === 'unlearned')
      break
    case 'review':
      pool = pool.filter((q) => {
        const record = records[q.id]
        return record ? isDueForReview(record, Date.now()) || record.status === 'review' : false
      })
      break
    case 'starred':
      pool = pool.filter((q) => flags[q.id]?.starred)
      break
    case 'random':
      return shuffle(pool, seed)
        .slice(0, 20)
        .map((q) => q.id)
    default:
      break
  }
  return pool.map((q) => q.id)
}

/** The question after `currentId` in the session, wrapping to the first one. */
export function nextIdIn(ids: readonly string[], currentId: string): string | null {
  if (ids.length === 0) return null
  const index = ids.indexOf(currentId)
  if (index === -1) return ids[0]
  return ids[(index + 1) % ids.length]
}

export function prevIdIn(ids: readonly string[], currentId: string): string | null {
  if (ids.length === 0) return null
  const index = ids.indexOf(currentId)
  if (index === -1) return ids[0]
  return ids[(index - 1 + ids.length) % ids.length]
}
