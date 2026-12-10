/** List rows shared by the bank, notes, starred and home screens. */
import React from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { DIFFICULTY_LABELS, STATUS_LABELS, type Question, type StudyStatus } from '@/types'
import { moduleHue } from '@/logic/moduleHue'
import { useModuleColors } from '@/ui/tone'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import { Tag, Txt } from '@/ui/kit'
import { Icon } from '@/ui/Icon'
import { plainText } from '@/logic/questions'

export function StatusDot({ status, size = 8 }: { status: StudyStatus; size?: number }) {
  const c = useColors()
  const color =
    status === 'mastered' ? c.success : status === 'review' ? c.warning : c.lineStrong
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      }}
    />
  )
}

export function ModuleDot({ module, size = 8 }: { module: string; size?: number }) {
  const colors = useModuleColors(module)
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.text }}
    />
  )
}

export function DifficultyTag({ difficulty }: { difficulty: 1 | 2 | 3 }) {
  const c = useColors()
  const tone = difficulty === 1 ? c.success : difficulty === 2 ? c.warning : c.danger
  const bg = difficulty === 1 ? c.successMuted : difficulty === 2 ? c.warningMuted : c.dangerMuted
  return <Tag label={DIFFICULTY_LABELS[difficulty]} color={tone} bg={bg} />
}

export function StatusTag({ status }: { status: StudyStatus }) {
  const c = useColors()
  if (status === 'unlearned') return null
  const mastered = status === 'mastered'
  return (
    <Tag
      label={STATUS_LABELS[status]}
      color={mastered ? c.success : c.warning}
      bg={mastered ? c.successMuted : c.warningMuted}
    />
  )
}

export function QuestionRow({
  question,
  status,
  starred,
  onPress,
  showModule,
}: {
  question: Question
  status: StudyStatus
  starred?: boolean
  onPress: () => void
  showModule?: boolean
}) {
  const c = useColors()
  const moduleColors = useModuleColors(question.module)
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={question.question}
      style={({ pressed }) => [styles.row, { borderBottomColor: c.line, opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={{ flex: 1 }}>
        <Txt size={FONT.md} weight="500" numberOfLines={2}>
          {plainText(question.question)}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
          {showModule ? (
            <Tag
              label={question.module}
              color={moduleColors.text}
              bg={moduleColors.bg}
              size={FONT.xs}
            />
          ) : null}
          <DifficultyTag difficulty={question.difficulty} />
          <StatusTag status={status} />
          {starred ? <Icon name="star-filled" size={13} color={c.warning} /> : null}
        </View>
      </View>
      <Icon name="chevron-right" size={16} color={c.fgSubtle} />
    </Pressable>
  )
}

/** Module tile with progress, used on the home and bank screens. */
export function ModuleCard({
  module,
  total,
  mastered,
  review,
  onPress,
}: {
  module: string
  total: number
  mastered: number
  review: number
  onPress: () => void
}) {
  const colors = useModuleColors(module)
  const c = useColors()
  const ratio = total > 0 ? mastered / total : 0
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${module}，共 ${total} 题`}
      style={({ pressed }) => [
        {
          width: '48.6%',
          backgroundColor: c.surface,
          borderRadius: RADIUS.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: c.line,
          padding: SPACE.md,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <ModuleDot module={module} />
        <Txt size={FONT.md} weight="600" numberOfLines={1} style={{ flex: 1 }}>
          {module}
        </Txt>
      </View>
      <Txt size={FONT.xs} color={c.fgSubtle} style={{ marginTop: 6 }}>
        {total} 题 · 已掌握 {mastered}
      </Txt>
      <View style={{ marginTop: SPACE.sm }}>
        <View
          style={{ height: 4, borderRadius: 2, backgroundColor: colors.bg, overflow: 'hidden' }}
        >
          <View
            style={{
              width: `${Math.round(ratio * 100)}%`,
              height: '100%',
              backgroundColor: colors.text,
            }}
          />
        </View>
      </View>
      {review > 0 ? (
        <Txt size={FONT.xs} color={c.warning} style={{ marginTop: 6 }}>
          {review} 题待复习
        </Txt>
      ) : null}
    </Pressable>
  )
}

export function moduleHueOf(module: string) {
  return moduleHue(module)
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    paddingVertical: SPACE.md,
    paddingHorizontal: SPACE.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
})
