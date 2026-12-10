import { describe, expect, it } from '@jest/globals'
import { buildDailyIds, buildPracticeIds, nextIdIn, prevIdIn } from './practice'
import type { Question, StudyRecordMap } from '@/types'

const question = (id: string, module = 'JS基础'): Question => ({
  id,
  module,
  difficulty: 1,
  question: id,
  answer: 'a',
  tags: [],
})

const questions = [question('1'), question('2'), question('3'), question('4')]

describe('buildPracticeIds', () => {
  const now = Date.now()

  it('returns every question for mode=all', () => {
    expect(buildPracticeIds(questions, {}, {}, { mode: 'all' })).toEqual(['1', '2', '3', '4'])
  })

  it('keeps only unlearned questions for mode=new', () => {
    const records: StudyRecordMap = {
      '1': { questionId: '1', status: 'mastered', lastUpdated: now, reviewCount: 0 },
    }
    expect(buildPracticeIds(questions, records, {}, { mode: 'new' })).toEqual(['2', '3', '4'])
  })

  it('keeps only starred questions for mode=starred', () => {
    expect(
      buildPracticeIds(questions, {}, { '3': { starred: true } }, { mode: 'starred' }),
    ).toEqual(['3'])
  })

  it('caps random practice at 20 questions', () => {
    const many = Array.from({ length: 30 }, (_, i) => question(`q${i}`))
    expect(buildPracticeIds(many, {}, {}, { mode: 'random', seed: 3 })).toHaveLength(20)
  })

  it('applies module and difficulty filters', () => {
    const mixed = [question('a', 'JS基础'), question('b', 'React')]
    expect(buildPracticeIds(mixed, {}, {}, { mode: 'all', modules: ['React'] })).toEqual(['b'])
  })
})

describe('buildDailyIds', () => {
  it('prefers questions that were never studied', () => {
    const records: StudyRecordMap = {
      '1': { questionId: '1', status: 'mastered', lastUpdated: Date.now(), reviewCount: 0 },
    }
    expect(buildDailyIds(['1', '2', '3'], records, 5)).toEqual(['2', '3'])
  })

  it('falls back to a sample when everything is mastered', () => {
    const now = Date.now()
    const records: StudyRecordMap = {
      '1': { questionId: '1', status: 'mastered', lastUpdated: now, reviewCount: 0 },
      '2': { questionId: '2', status: 'mastered', lastUpdated: now, reviewCount: 0 },
    }
    expect(buildDailyIds(['1', '2'], records, 5)).toHaveLength(2)
  })
})

describe('nextIdIn / prevIdIn', () => {
  const ids = ['a', 'b', 'c']

  it('walks forward and wraps', () => {
    expect(nextIdIn(ids, 'a')).toBe('b')
    expect(nextIdIn(ids, 'c')).toBe('a')
  })

  it('walks backward and wraps', () => {
    expect(prevIdIn(ids, 'a')).toBe('c')
    expect(prevIdIn(ids, 'b')).toBe('a')
  })

  it('returns null for an empty session', () => {
    expect(nextIdIn([], 'a')).toBeNull()
    expect(prevIdIn([], 'a')).toBeNull()
  })
})
