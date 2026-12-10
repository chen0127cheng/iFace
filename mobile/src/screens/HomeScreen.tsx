import { useNavigation, type CompositeNavigationProp } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React, { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { toDateKey } from '@/logic/date'
import { buildDailyIds } from '@/logic/practice'
import { moduleStats } from '@/logic/questions'
import { dueRecords } from '@/logic/studyLogic'
import type { RootStackParamList, TabParamList } from '@/navigation/types'
import { useAppStore } from '@/store/useAppStore'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import { Icon, type IconName } from '@/ui/Icon'
import { Button, Card, Progress, Screen, SectionTitle, Txt } from '@/ui/kit'
import { ModuleCard, QuestionRow } from '@/ui/rows'

type TabNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: IconName
  label: string
  value: string
  tone: string
}) {
  const c = useColors()
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: c.surface,
        borderRadius: RADIUS.lg,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.line,
        padding: SPACE.md,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Icon name={icon} size={14} color={tone} />
        <Txt size={FONT.xs} color={c.fgMuted}>
          {label}
        </Txt>
      </View>
      <Txt size={FONT.xl} weight="700" style={{ marginTop: 4 }}>
        {value}
      </Txt>
    </View>
  )
}

export function HomeScreen() {
  const c = useColors()
  const navigation = useNavigation<TabNavigation>()
  const questions = useAppStore((s) => s.questions)
  const records = useAppStore((s) => s.records)
  const flags = useAppStore((s) => s.flags)
  const streak = useAppStore((s) => s.streak)
  const dailyGoal = useAppStore((s) => s.dailyGoal)

  const counts = useMemo(() => {
    let mastered = 0
    let review = 0
    for (const q of questions) {
      const status = records[q.id]?.status
      if (status === 'mastered') mastered += 1
      else if (status === 'review') review += 1
    }
    return { mastered, review, unlearned: questions.length - mastered - review }
  }, [questions, records])

  const due = useMemo(() => dueRecords(records, Date.now()).length, [records])
  const todayCount = streak.lastActivityDate === toDateKey() ? streak.todayCount : 0
  const goalRatio = dailyGoal > 0 ? todayCount / dailyGoal : 0
  const moduleRows = useMemo(() => moduleStats(questions, records), [questions, records])
  const daily = useMemo(() => buildDailyIds(questions.map((q) => q.id), records, 10), [questions, records])
  const dailyQuestions = useMemo(
    () => daily.map((id) => questions.find((q) => q.id === id)).filter((q) => q !== undefined),
    [daily, questions],
  )

  const openQuestion = (id: string, ids?: string[]) =>
    navigation.navigate('Question', { id, ids })

  const startDaily = () => {
    const first = dailyQuestions[0]
    if (first) openQuestion(first.id, daily)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={['top']}>
      <Screen edges={[]}>
        <View style={{ paddingHorizontal: SPACE.lg, paddingTop: SPACE.md, paddingBottom: SPACE.sm }}>
          <Txt size={FONT.xxl} weight="700">
            早上好 👋
          </Txt>
          <Txt size={FONT.sm} color={c.fgMuted} style={{ marginTop: 2 }}>
            今天也要稳稳地刷题 · 已掌握 {counts.mastered}/{questions.length}
          </Txt>
        </View>

        {/* Daily goal */}
        <Card style={{ marginHorizontal: SPACE.lg, marginTop: SPACE.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Txt size={FONT.sm} color={c.fgMuted}>
                今日练习
              </Txt>
              <Txt size={FONT.xxl} weight="700" style={{ marginTop: 2 }}>
                {todayCount}
                <Txt size={FONT.md} color={c.fgSubtle}>
                  {' '}
                  / {dailyGoal} 题
                </Txt>
              </Txt>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="flame" size={16} color={c.warning} />
                <Txt size={FONT.sm} color={c.fgMuted}>
                  连续 {streak.currentStreak} 题
                </Txt>
              </View>
              <Txt size={FONT.xs} color={c.fgSubtle}>
                最佳 {streak.bestStreak}
              </Txt>
            </View>
          </View>
          <Progress value={goalRatio} style={{ marginTop: SPACE.md }} />
          <View style={{ flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.lg }}>
            <Button label="开始刷题" icon="practice" onPress={startDaily} style={{ flex: 1 }} />
            <Button
              label="待复习"
              variant="secondary"
              icon="shuffle"
              onPress={() => navigation.navigate('Practice', { mode: 'review' })}
              style={{ flex: 1 }}
            />
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: SPACE.sm, marginHorizontal: SPACE.lg, marginTop: SPACE.md }}>
          <StatCard icon="check" label="已掌握" value={String(counts.mastered)} tone={c.success} />
          <StatCard icon="flame" label="待复习" value={String(due)} tone={c.warning} />
          <StatCard icon="book" label="未学习" value={String(counts.unlearned)} tone={c.accent} />
        </View>

        <SectionTitle
          title="每日推荐"
          action="全部题目"
          onAction={() => navigation.navigate('Bank')}
        />
        <View style={{ backgroundColor: c.surface, borderRadius: RADIUS.lg, marginHorizontal: SPACE.lg, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: c.line }}>
          {dailyQuestions.slice(0, 5).map((question) => (
            <QuestionRow
              key={question.id}
              question={question}
              status={records[question.id]?.status ?? 'unlearned'}
              starred={flags[question.id]?.starred}
              onPress={() => openQuestion(question.id, daily)}
              showModule
            />
          ))}
        </View>

        <SectionTitle
          title="按模块"
          action="题库"
          onAction={() => navigation.navigate('Bank')}
        />
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: SPACE.sm,
            paddingHorizontal: SPACE.lg,
          }}
        >
          {moduleRows.map((row) => (
            <ModuleCard
              key={row.module}
              module={row.module}
              total={row.total}
              mastered={row.mastered}
              review={row.review}
              onPress={() => navigation.navigate('Bank', { module: row.module })}
            />
          ))}
        </View>
      </Screen>
    </SafeAreaView>
  )
}

