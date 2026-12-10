import { create } from 'zustand'
import { BUILTIN_CATEGORIES } from '@/data/catalog'
import { validateQuestions } from '@/lib/schema'
import { toDateKey } from '@/logic/date'
import {
  buildStatusRecord,
  clampDailyGoal,
  countStatuses,
  DAILY_GOAL_DEFAULT,
  estimateDaysLeft,
  emptyStreak,
  incrementStreak as nextStreakAfterMark,
  parseStreak,
  parseThemePreference,
  resetStreak as nextStreakAfterReset,
  resolveTheme,
  rollStreakToToday,
  type StatusCounts,
  type StreakData,
  type ThemePreference,
} from '@/logic/studyLogic'
import { BUILTIN_QUESTIONS_VERSION, KEYS, readJSON, readString, writeJSON, writeString } from '@/lib/storage'
import type {
  Question,
  QuestionNote,
  QuestionFlag,
  StudyRecord,
  StudyRecordMap,
  StudyStatus,
} from '@/types'

/**
 * The whole app state that needs to persist.
 *
 * The web app splits this over IndexedDB (questions, records, notes) and localStorage
 * (preferences). On Android there is exactly one user and one process, so a single JSON
 * document in AsyncStorage is simpler, fast enough for ~2.4k questions, and trivially
 * readable by a future backup / sync feature.
 */

interface DbShape {
  version: number
  questions: Question[]
  records: StudyRecordMap
  notes: Record<string, QuestionNote>
  flags: Record<string, QuestionFlag>
}

const DB_KEY = 'iface:db'

function emptyDb(): DbShape {
  return { version: 1, questions: [], records: {}, notes: {}, flags: {} }
}

/** Seed with the bundled banks, validated exactly like the web importer does. */
function seedQuestions(): Question[] {
  const out: Question[] = []
  const seen = new Set<string>()
  for (const category of BUILTIN_CATEGORIES) {
    for (const file of category.files) {
      const { valid } = validateQuestions(file.load())
      for (const question of valid) {
        if (seen.has(question.id)) continue
        seen.add(question.id)
        out.push({ ...question, tags: question.tags ?? [] })
      }
    }
  }
  return out
}

export interface AppState {
  ready: boolean
  questions: Question[]
  byId: Map<string, Question>
  records: StudyRecordMap
  notes: Record<string, QuestionNote>
  flags: Record<string, QuestionFlag>
  statusCounts: StatusCounts

  theme: ThemePreference
  systemDark: boolean
  dailyGoal: number
  streak: StreakData

  init: () => Promise<void>
  setSystemDark: (dark: boolean) => void
  setTheme: (theme: ThemePreference) => void
  setDailyGoal: (n: number) => void

  getStatus: (questionId: string) => StudyStatus
  setStatus: (questionId: string, status: StudyStatus, record?: StudyRecord) => void
  incrementStreak: () => void
  isStarred: (questionId: string) => boolean
  toggleStar: (questionId: string) => void
  saveNote: (questionId: string, content: string) => void
  resetProgress: () => Promise<void>
}

let persistTimer: ReturnType<typeof setTimeout> | null = null

function schedulePersist(db: DbShape): void {
  if (persistTimer) clearTimeout(persistTimer)
  persistTimer = setTimeout(() => {
    persistTimer = null
    void writeJSON(DB_KEY, db)
  }, 150)
}

function snapshot(get: () => AppState): DbShape {
  const s = get()
  return {
    version: 1,
    questions: s.questions,
    records: s.records,
    notes: s.notes,
    flags: s.flags,
  }
}

export const useAppStore = create<AppState>()((set, get) => ({
  ready: false,
  questions: [],
  byId: new Map(),
  records: {},
  notes: {},
  flags: {},
  statusCounts: { unlearned: 0, mastered: 0, review: 0 },

  theme: 'system',
  systemDark: false,
  dailyGoal: DAILY_GOAL_DEFAULT,
  streak: emptyStreak(toDateKey()),

  async init() {
    const stored = await readJSON<DbShape>(DB_KEY, emptyDb())
    const seeded = await readString(KEYS.seeded)
    const questions = seeded && stored.questions.length > 0 ? stored.questions : seedQuestions()
    if (!seeded || stored.questions.length === 0) {
      await writeString(KEYS.seeded, BUILTIN_QUESTIONS_VERSION)
    }

    const byId = new Map(questions.map((q) => [q.id, q] as const))
    const today = toDateKey()
    const theme = parseThemePreference(await readString(KEYS.theme))
    const storedGoal = await readJSON<number | null>(KEYS.dailyGoal, null)
    const storedStreak = parseStreak(await readJSON<unknown>(KEYS.streak, null))

    set({
      ready: true,
      questions,
      byId,
      records: stored.records ?? {},
      notes: stored.notes ?? {},
      flags: stored.flags ?? {},
      statusCounts: countStatuses(stored.records ?? {}),
      theme,
      dailyGoal: clampDailyGoal(storedGoal ?? DAILY_GOAL_DEFAULT),
      streak: rollStreakToToday(storedStreak ?? emptyStreak(today), today),
    })

    if (!seeded || stored.questions.length === 0) {
      await writeJSON(DB_KEY, snapshot(get))
    }
  },

  setSystemDark(systemDark) {
    set({ systemDark })
  },

  setTheme(theme) {
    set({ theme })
    void writeString(KEYS.theme, theme)
  },

  setDailyGoal(n) {
    const dailyGoal = clampDailyGoal(n)
    set({ dailyGoal })
    void writeJSON(KEYS.dailyGoal, dailyGoal)
  },

  getStatus: (questionId) => get().records[questionId]?.status ?? 'unlearned',

  setStatus(questionId, status, record) {
    const nextRecord =
      record ??
      buildStatusRecord(get().records[questionId], questionId, status, false, Date.now())
    const records = { ...get().records, [questionId]: nextRecord }
    set({ records, statusCounts: countStatuses(records) })
    schedulePersist(snapshot(get))
  },

  incrementStreak() {
    const today = toDateKey()
    const streak = nextStreakAfterMark(rollStreakToToday(get().streak, today), today)
    set({ streak })
    void writeJSON(KEYS.streak, streak)
  },

  isStarred: (questionId) => get().flags[questionId]?.starred === true,

  toggleStar(questionId) {
    const now = Date.now()
    const existing = get().flags[questionId]
    const starred = !existing?.starred
    const flags = {
      ...get().flags,
      [questionId]: { questionId, starred, createdAt: existing?.createdAt ?? now, updatedAt: now },
    }
    set({ flags })
    schedulePersist(snapshot(get))
  },

  saveNote(questionId, content) {
    const now = Date.now()
    const trimmed = content.trim()
    const notes = { ...get().notes }
    if (!trimmed) {
      delete notes[questionId]
    } else {
      notes[questionId] = {
        questionId,
        content,
        createdAt: get().notes[questionId]?.createdAt ?? now,
        updatedAt: now,
      }
    }
    set({ notes })
    schedulePersist(snapshot(get))
  },

  async resetProgress() {
    const today = toDateKey()
    const streak = nextStreakAfterReset(get().streak, today)
    set({ records: {}, statusCounts: countStatuses({}), notes: {}, flags: {}, streak })
    void writeJSON(KEYS.streak, streak)
    schedulePersist(snapshot(get))
  },
}))

// ─── Selectors used across screens ───────────────────────────────────────────

export function selectResolvedTheme(state: AppState): 'light' | 'dark' {
  return resolveTheme(state.theme, state.systemDark)
}

export function estimatedDaysLeft(state: AppState): number {
  return estimateDaysLeft(state.records, state.questions.length, state.dailyGoal)
}

export function noteCount(state: AppState): number {
  return Object.keys(state.notes).length
}
