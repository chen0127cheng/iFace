import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React, { useMemo, useState } from 'react'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { dueRecords } from '@/logic/studyLogic'
import { buildPracticeIds, buildDailyIds } from '@/logic/practice'
import { moduleStats } from '@/logic/questions'
import type { RootStackParamList, TabParamList } from '@/navigation/types'
import { useAppStore } from '@/store/useAppStore'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import type { Difficulty, PracticeMode } from '@/types'
import { DIFFICULTY_LABELS, PRACTICE_MODE_LABELS } from '@/types'
import { Button, Card, Chip, Row, Screen, SegmentedControl, Txt } from '@/ui/kit'
import { Icon } from '@/ui/Icon'

type Nav = NativeStackNavigationProp<RootStackParamList>

const MODES: PracticeMode[] = ['all', 'new', 'review', 'starred', 'random']

export function PracticeScreen() {
  const c = useColors()
  const navigation = useNavigation<Nav>()
  const route = useRoute<RouteProp<TabParamList, 'Practice'>>()
  const questions = useAppStore((s) => s.questions)
  const records = useAppStore((s) => s.records)
  const flags = useAppStore((s) => s.flags)

  const [mode, setMode] = useState<PracticeMode>((route.params?.mode as PracticeMode) ?? 'all')
  const [module, setModule] = useState<string | null>(route.params?.module ?? null)
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)

  const modules = useMemo(() => moduleStats(questions, records), [questions, records])
  const dueCount = useMemo(() => dueRecords(records, Date.now()).length, [records])
  const dailyCount = useMemo(
    () => buildDailyIds(questions.map((q) => q.id), records, 10).length,
    [questions, records],
  )

  const ids = useMemo(
    () =>
      buildPracticeIds(questions, records, flags, {
        mode,
        modules: module ? [module] : [],
        difficulty,
      }),
    [questions, records, flags, mode, module, difficulty],
  )

  const start = () => {
    const first = ids[0]
    if (!first) return
    if (mode === 'random') return navigation.navigate('Question', { id: first, ids })
    navigation.navigate('Question', { id: first, ids })
  }

  const startDue = () => {
    const dueIds = dueRecords(records, Date.now())
      .map((r) => r.questionId)
      .filter((id) => questions.some((q) => q.id === id))
    if (dueIds[0]) navigation.navigate('Question', { id: dueIds[0], ids: dueIds })
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={['top']}>
      <Screen edges={[]}>
        <View style={{ paddingHorizontal: SPACE.lg, paddingTop: SPACE.md }}>
          <Txt size={FONT.xxl} weight="700">
            练习
          </Txt>
          <Txt size={FONT.sm} color={c.fgMuted} style={{ marginTop: 2 }}>
            选好范围，开始作答；先作答再看答案
          </Txt>
        </View>

        <View style={{ flexDirection: 'row', gap: SPACE.sm, marginHorizontal: SPACE.lg, marginTop: SPACE.lg }}>
          <PicksCard
            icon="flame"
            title="待复习"
            subtitle={`${dueCount} 道到期`}
            onPress={startDue}
            tone={c.warning}
            disabled={dueCount === 0}
          />
          <PicksCard
            icon="book"
            title="每日推荐"
            subtitle={`今天 ${dailyCount} 道`}
            onPress={() => {
              const daily = buildDailyIds(questions.map((q) => q.id), records, 10)
              if (daily[0]) navigation.navigate('Question', { id: daily[0], ids: daily })
            }}
            tone={c.accent}
          />
        </View>

        <Card style={{ marginHorizontal: SPACE.lg, marginTop: SPACE.lg }}>
          <Txt size={FONT.sm} weight="600" color={c.fgMuted}>
            练习方式
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: SPACE.sm }}>
            {MODES.map((m) => (
              <Chip key={m} label={PRACTICE_MODE_LABELS[m]} active={mode === m} onPress={() => setMode(m)} />
            ))}
          </View>

          <Txt size={FONT.sm} weight="600" color={c.fgMuted} style={{ marginTop: SPACE.lg }}>
            模块
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: SPACE.sm }}>
            <Chip label="全部" active={!module} onPress={() => setModule(null)} />
            {modules.map((m) => (
              <Chip
                key={m.module}
                label={m.module}
                active={module === m.module}
                onPress={() => setModule(module === m.module ? null : m.module)}
              />
            ))}
          </View>

          <Txt size={FONT.sm} weight="600" color={c.fgMuted} style={{ marginTop: SPACE.lg }}>
            难度
          </Txt>
          <View style={{ marginTop: SPACE.sm }}>
            <SegmentedControl
              value={difficulty ? String(difficulty) : '0'}
              onChange={(value) =>
                setDifficulty(value === '0' ? null : (Number(value) as Difficulty))
              }
              options={[
                { value: '0', label: '全部' },
                { value: '1', label: DIFFICULTY_LABELS[1] },
                { value: '2', label: DIFFICULTY_LABELS[2] },
                { value: '3', label: DIFFICULTY_LABELS[3] },
              ]}
            />
          </View>
        </Card>

        <View style={{ marginHorizontal: SPACE.lg, marginTop: SPACE.lg }}>
          <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
            <Txt size={FONT.md} color={c.fgMuted}>
              本次可练
            </Txt>
            <Txt size={FONT.md} weight="700">
              {ids.length} 题
            </Txt>
          </Row>
          <Button
            label={ids.length ? '开始练习' : '暂无可练习题目'}
            icon="practice"
            disabled={ids.length === 0}
            onPress={start}
          />
          <Txt size={FONT.xs} color={c.fgSubtle} style={{ marginTop: SPACE.sm, textAlign: 'center' }}>
            练习中可左右滑动切换题目，答完可直接标记掌握程度
          </Txt>
        </View>
      </Screen>
    </SafeAreaView>
  )
}

function PicksCard({
  icon,
  title,
  subtitle,
  onPress,
  tone,
  disabled,
}: {
  icon: 'flame' | 'book'
  title: string
  subtitle: string
  onPress: () => void
  tone: string
  disabled?: boolean
}) {
  const c = useColors()
  return (
    <View style={{ flex: 1 }}>
      <Card onPress={disabled ? undefined : onPress} style={disabled ? { opacity: 0.5 } : undefined}>
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: RADIUS.md,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.surfaceMuted,
          }}
        >
          <Icon name={icon} size={18} color={tone} />
        </View>
        <Txt size={FONT.md} weight="600" style={{ marginTop: SPACE.sm }}>
          {title}
        </Txt>
        <Txt size={FONT.xs} color={c.fgSubtle} style={{ marginTop: 2 }}>
          {subtitle}
        </Txt>
      </Card>
    </View>
  )
}
