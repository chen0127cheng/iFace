/**
 * Renders the blocks produced by `parseMarkdown` / `parseInline` with plain RN text.
 * No WebView: answers stay selectable, copyable and readable at any font scale.
 */
import React, { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { parseInline, parseMarkdown, type InlineToken } from '@/logic/markdown'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'

function InlineText({
  text,
  size,
  color,
}: {
  text: string
  size: number
  color?: string
}) {
  const c = useColors()
  const tokens: InlineToken[] = useMemo(() => parseInline(text), [text])
  return (
    <Text style={{ fontSize: size, lineHeight: size * 1.66, color: color ?? c.fg }}>
      {tokens.map((token, index) => {
        switch (token.type) {
          case 'bold':
            return (
              <Text key={index} style={{ fontWeight: '700' }}>
                {token.value}
              </Text>
            )
          case 'italic':
            return (
              <Text key={index} style={{ fontStyle: 'italic' }}>
                {token.value}
              </Text>
            )
          case 'code':
            return (
              <Text
                key={index}
                style={{
                  fontFamily: 'monospace',
                  fontSize: size - 1,
                  color: c.accent,
                  backgroundColor: c.accentMuted,
                }}
              >
                {` ${token.value} `}
              </Text>
            )
          case 'link':
            return (
              <Text key={index} style={{ color: c.accent, textDecorationLine: 'underline' }}>
                {token.label}
              </Text>
            )
          default:
            return <Text key={index}>{token.value}</Text>
        }
      })}
    </Text>
  )
}

export function Markdown({ markdown, selectable }: { markdown: string; selectable?: boolean }) {
  const c = useColors()
  const blocks = useMemo(() => parseMarkdown(markdown), [markdown])

  return (
    <View style={{ gap: SPACE.sm }}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            const size = block.level === 1 ? FONT.xl : block.level === 2 ? FONT.lg : FONT.md + 1
            return (
              <View key={index} style={{ marginTop: index === 0 ? 0 : SPACE.sm }}>
                <InlineText text={block.text} size={size} />
              </View>
            )
          }
          case 'paragraph':
            return (
              <Text
                key={index}
                selectable={selectable}
                style={{ fontSize: FONT.md + 1, lineHeight: (FONT.md + 1) * 1.66, color: c.fg }}
              >
                {parseInline(block.text).map((t, i) =>
                  t.type === 'text' ? (
                    <Text key={i}>
                      {t.value.replace(/\n/g, ' ')}
                      {block.text.includes('\n') ? '  ' : ''}
                    </Text>
                  ) : t.type === 'bold' ? (
                    <Text key={i} style={{ fontWeight: '700' }}>
                      {t.value}
                    </Text>
                  ) : t.type === 'italic' ? (
                    <Text key={i} style={{ fontStyle: 'italic' }}>
                      {t.value}
                    </Text>
                  ) : t.type === 'code' ? (
                    <Text key={i} style={{ fontFamily: 'monospace', color: c.accent }}>
                      {t.value}
                    </Text>
                  ) : (
                    <Text key={i} style={{ color: c.accent, textDecorationLine: 'underline' }}>
                      {t.label}
                    </Text>
                  ),
                )}
              </Text>
            )
          case 'list':
            return (
              <View key={index} style={{ gap: 6 }}>
                {block.items.map((item, itemIndex) => (
                  <View key={itemIndex} style={{ flexDirection: 'row', paddingRight: SPACE.sm }}>
                    <Text
                      style={{
                        width: block.ordered ? 22 : 14,
                        fontSize: FONT.md + 1,
                        lineHeight: (FONT.md + 1) * 1.6,
                        color: c.fgMuted,
                      }}
                    >
                      {block.ordered ? `${itemIndex + 1}.` : '•'}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <InlineText text={item} size={FONT.md + 1} />
                    </View>
                  </View>
                ))}
              </View>
            )
          case 'quote':
            return (
              <View
                key={index}
                style={{
                  borderLeftWidth: 3,
                  borderLeftColor: c.lineStrong,
                  paddingLeft: SPACE.md,
                  paddingVertical: 2,
                }}
              >
                <InlineText text={block.text} size={FONT.md} color={c.fgMuted} />
              </View>
            )
          case 'code':
            return (
              <View
                key={index}
                style={{
                  backgroundColor: c.surfaceMuted,
                  borderRadius: RADIUS.sm,
                  padding: SPACE.md,
                }}
              >
                {block.language ? (
                  <Text style={{ fontSize: FONT.xs, color: c.fgSubtle, marginBottom: 4 }}>
                    {block.language}
                  </Text>
                ) : null}
                <Text
                  selectable
                  style={{
                    fontFamily: 'monospace',
                    fontSize: FONT.sm,
                    lineHeight: FONT.sm * 1.55,
                    color: c.fg,
                  }}
                >
                  {block.code}
                </Text>
              </View>
            )
          case 'rule':
            return <View key={index} style={[styles.rule, { backgroundColor: c.line }]} />
          default:
            return null
        }
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  rule: { height: StyleSheet.hairlineWidth, marginVertical: SPACE.sm },
})
