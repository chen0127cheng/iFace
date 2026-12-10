/**
 * Shared domain types for the iFace Android app.
 *
 * These mirror `src/types/index.ts` of the web app so that data exported from the web
 * (backup JSON / Gist) can be read by the app and vice versa.
 */

export const BUILTIN_MODULES = [
  'JS基础',
  'React',
  'Vue',
  '性能优化',
  '网络',
  'CSS',
  'TypeScript',
  '手写题',
  '项目深挖',
  'Go基础',
  '并发编程',
  '内存与GC',
  '工程化',
  'Web开发',
  'LLM基础',
  'Prompt工程',
  'Agent架构',
  'RAG与知识库',
  '工具调用与工作流',
  '评测与线上优化',
  'AI工程化',
  'AI应用实践',
  'Java基础',
  'Java并发',
  'JVM',
  'Spring框架',
  '计算机网络',
  'MySQL',
  'Redis',
] as const

export type BuiltinModule = (typeof BUILTIN_MODULES)[number]

export type Module = string

export type Difficulty = 1 | 2 | 3

export type StudyStatus = 'unlearned' | 'mastered' | 'review'

export interface Question {
  id: string
  module: Module
  difficulty: Difficulty
  question: string
  answer: string
  tags: string[]
  source?: string
}

export interface StudyRecord {
  questionId: string
  status: StudyStatus
  lastUpdated: number
  reviewCount: number
}

export type StudyRecordMap = Record<string, StudyRecord>

export interface QuestionNote {
  questionId: string
  content: string
  createdAt: number
  updatedAt: number
}

export interface QuestionFlag {
  questionId: string
  starred: boolean
  createdAt: number
  updatedAt: number
}

export interface QuestionAnswerOverride {
  questionId: string
  content: string
  createdAt: number
  updatedAt: number
}

/** A category groups one or more modules under a display label. */
export interface CategoryEntry {
  name: string
  modules: string[]
  builtin: boolean
  order: number
}

export type CategoryMap = Record<string, CategoryEntry>

export type PracticeMode = 'all' | 'new' | 'review' | 'starred' | 'random'

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  1: '初级',
  2: '中级',
  3: '高级',
}

export const STATUS_LABELS: Record<StudyStatus, string> = {
  unlearned: '未学习',
  mastered: '已掌握',
  review: '待复习',
}

export const PRACTICE_MODE_LABELS: Record<PracticeMode, string> = {
  all: '全部题目',
  new: '只练未学',
  review: '待复习',
  starred: '重点题',
  random: '随机 20 题',
}
