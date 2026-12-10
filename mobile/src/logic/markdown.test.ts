import { describe, expect, it } from '@jest/globals'
import { parseInline, parseMarkdown } from './markdown'

describe('parseInline', () => {
  it('splits bold, code, links and italic', () => {
    const tokens = parseInline('**闭包** 是 `函数` 与 [文档](https://mdn.io) *组合*')
    expect(tokens.map((t) => t.type)).toEqual([
      'bold',
      'text',
      'code',
      'text',
      'link',
      'text',
      'italic',
    ])
    expect(tokens[0]).toEqual({ type: 'bold', value: '闭包' })
    expect(tokens[4]).toEqual({ type: 'link', value: 'https://mdn.io', label: '文档' })
  })

  it('keeps plain text untouched', () => {
    expect(parseInline('没有格式')).toEqual([{ type: 'text', value: '没有格式' }])
  })
})

describe('parseMarkdown', () => {
  it('parses headings, lists, quotes, code fences and rules', () => {
    const blocks = parseMarkdown(
      ['# 标题', '', '第一段', '', '- 甲', '- 乙', '', '> 引用', '', '```js', 'const a = 1', '```', '', '---'].join(
        '\n',
      ),
    )
    expect(blocks).toEqual([
      { type: 'heading', level: 1, text: '标题' },
      { type: 'paragraph', text: '第一段' },
      { type: 'list', ordered: false, items: ['甲', '乙'] },
      { type: 'quote', text: '引用' },
      { type: 'code', language: 'js', code: 'const a = 1' },
      { type: 'rule' },
    ])
  })

  it('handles numbered lists and keeps inline markdown for rendering', () => {
    const blocks = parseMarkdown('1. **A**\n2. B')
    expect(blocks).toEqual([{ type: 'list', ordered: true, items: ['**A**', 'B'] }])
  })

  it('treats an unclosed fence as code to the end', () => {
    expect(parseMarkdown('```\nx')).toEqual([{ type: 'code', language: '', code: 'x' }])
  })
})
