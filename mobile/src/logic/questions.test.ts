import { describe, expect, it } from '@jest/globals'
import { applyFilters, moduleStats, plainText, shuffle } from './questions'
import type { Question, StudyRecordMap } from '@/types'

const q = (id: string, module: string, difficulty: 1 | 2 | 3, question = id): Question => ({
  id,
  module,
  difficulty,
  question,
  answer: 'a',
  tags: ['tag'],
})

const questions = [q('1', 'JS基础', 1), q('2', 'React', 3), q('3', 'JS基础', 2, '闭包是什么')]

describe('applyFilters', () => {
  it('filters by module, difficulty and status', () => {
    const records: StudyRecordMap = {
      '2': { questionId: '2', status: 'mastered', lastUpdated: 1, reviewCount: 0 },
    }
    expect(applyFilters(questions, { modules: ['JS基础'] }, records).map((x) => x.id)).toEqual([
      '1',
      '3',
    ])
    expect(applyFilters(questions, { difficulties: [3] }, records).map((x) => x.id)).toEqual(['2'])
    expect(applyFilters(questions, { statuses: ['mastered'] }, records).map((x) => x.id)).toEqual([
      '2',
    ])
  })

  it('searches question text and tags', () => {
    expect(applyFilters(questions, { search: '闭包' }, {}).map((x) => x.id)).toEqual(['3'])
    expect(applyFilters(questions, { search: 'tag' }, {})).toHaveLength(3)
  })

  it('filters starred questions', () => {
    expect(
      applyFilters(questions, { starredOnly: true }, {}, { '2': { starred: true } }).map((x) => x.id),
    ).toEqual(['2'])
  })

  it('sorts by difficulty', () => {
    expect(applyFilters(questions, {}, {}, {}, 'difficulty-asc').map((x) => x.difficulty)).toEqual([
      1, 2, 3,
    ])
    expect(applyFilters(questions, {}, {}, {}, 'difficulty-desc')[0].id).toBe('2')
  })
})

describe('moduleStats', () => {
  it('counts totals and statuses per module', () => {
    const stats = moduleStats(questions, {
      '1': { questionId: '1', status: 'mastered', lastUpdated: 1, reviewCount: 0 },
      '3': { questionId: '3', status: 'review', lastUpdated: 1, reviewCount: 1 },
    })
    expect(stats).toEqual([
      { module: 'JS基础', total: 2, mastered: 1, review: 1 },
      { module: 'React', total: 1, mastered: 0, review: 0 },
    ])
  })
})

describe('shuffle', () => {
  it('is deterministic for the same seed and keeps the items', () => {
    const a = shuffle([1, 2, 3, 4, 5], 42)
    expect(shuffle([1, 2, 3, 4, 5], 42)).toEqual(a)
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5])
  })
})

describe('plainText', () => {
  it('strips markdown markers', () => {
    expect(plainText('**粗体** `code` [链接](x)')).toBe('粗体 code 链接')
  })
})
