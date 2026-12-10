import { useNavigation, type CompositeNavigationProp } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React, { useMemo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { toDateKey } from '@/logic/date'
import { moduleStats } from '@/logic/questions'
import type { RootStackParamList, TabParamList } from '@/navigation/types'
import { useAppStore } from '@/store/useAppStore'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import { Icon, type IconName } from '@/ui/Icon'
import { Card, Progress, Screen, SectionTitle, Txt } from '@/ui/kit'

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Me'>,
  NativeStackNavigationProp<RootStackParamList>
>

function MenuRow({
  icon,
  label,
  detail,
  onPress,
  danger,
}: {
  icon: IconName
  label: string
  detail?: string
  onPress: () => void
  danger?: boolean
}) {
  const c = useColors()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.menuRow,
        { borderBottomColor: c.line, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Icon name={icon} size={19} color={danger ? c.danger : c.fgMuted} />
      <Txt size={FONT.md} style={{ flex: 1, marginLeft: SPACE.md }} color={danger ? c.danger : c.fg}>
        {label}
      </Txt>
      {detail ? (
        <Txt size={FONT.sm} color={c.fgSubtle}>
          {detail}
        </Txt>
      ) : null}
      <Icon name="chevron-right" size={16} color={c.fgSubtle} />
    </Pressable>
  )
}

export function MeScreen() {
  const c = useColors()
  const navigation = useNavigation<Nav>()
  const questions = useAppStore((s) => s.questions)
  const records = useAppStore((s) => s.records)
  const notes = useAppStore((s) => s.notes)
  const flags = useAppStore((s) => s.flags)
  const streak = useAppStore((s) => s.streak)
  const dailyGoal = useAppStore((s) => s.dailyGoal)

  const stats = useMemo(() => {
    let mastered = 0
    let review = 0
    for (const q of questions) {
      const status = records[q.id]?.status
      if (status === 'mastered') mastered += 1
      else if (status === 'review') review += 1
    }
    return {
      mastered,
      review,
      unlearned: questions.length - mastered - review,
      noteCount: Object.keys(notes).length,
      starredCount: Object.values(flags).filter((f) => f.starred).length,
    }
  }, [questions, records, notes, flags])

  const moduleRows = useMemo(
    () => moduleStats(questions, records).sort((a, b) => b.mastered / b.total - a.mastered / a.total),
    [questions, records],
  )
  const todayCount = streak.lastActivityDate === toDateKey() ? streak.todayCount : 0
  const ratio = questions.length ? stats.mastered / questions.length : 0

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={['top']}>
      <Screen edges={[]}>
        <View style={{ paddingHorizontal: SPACE.lg, paddingTop: SPACE.md }}>
          <Txt size={FONT.xxl} weight="700">
            我的
          </Txt>
          <Txt size={FONT.sm} color={c.fgMuted} style={{ marginTop: 2 }}>
            本地账号 · 数据仅存放在这台手机上
          </Txt>
        </View>

        <Card style={{ marginHorizontal: SPACE.lg, marginTop: SPACE.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: c.accentMuted,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Txt size={FONT.lg} weight="700" color={c.accent}>
                iF
              </Txt>
            </View>
            <View style={{ flex: 1, marginLeft: SPACE.md }}>
              <Txt size={FONT.lg} weight="600">
                面试刷题进度
              </Txt>
              <Txt size={FONT.xs} color={c.fgSubtle} style={{ marginTop: 2 }}>
                今日 {todayCount} / {dailyGoal} 题 · 连击 {streak.currentStreak}
              </Txt>
            </View>
          </View>
          <View style={{ marginTop: SPACE.lg }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Txt size={FONT.xs} color={c.fgMuted}>
                总体掌握度
              </Txt>
              <Txt size={FONT.xs} weight="600">
                {Math.round(ratio * 100)}%
              </Txt>
            </View>
            <Progress value={ratio} />
          </View>
          <View style={{ flexDirection: 'row', marginTop: SPACE.lg }}>
            {[
              { label: '已掌握', value: stats.mastered, color: c.success },
              { label: '待复习', value: stats.review, color: c.warning },
              { label: '未学习', value: stats.unlearned, color: c.fgSubtle },
            ].map((item) => (
              <View key={item.label} style={{ flex: 1 }}>
                <Txt size={FONT.xl} weight="700" color={item.color}>
                  {item.value}
                </Txt>
                <Txt size={FONT.xs} color={c.fgSubtle}>
                  {item.label}
                </Txt>
              </View>
            ))}
          </View>
        </Card>

        <SectionTitle title="学习数据" />
        <View
          style={{
            marginHorizontal: SPACE.lg,
            backgroundColor: c.surface,
            borderRadius: RADIUS.lg,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
            overflow: 'hidden',
          }}
        >
          <MenuRow
            icon="note"
            label="我的笔记"
            detail={`${stats.noteCount} 条`}
            onPress={() => navigation.navigate('Notes')}
          />
          <MenuRow
            icon="star"
            label="重点题"
            detail={`${stats.starredCount} 题`}
            onPress={() => navigation.navigate('Starred')}
          />
          <MenuRow
            icon="settings"
            label="设置"
            onPress={() => navigation.navigate('Settings')}
          />
        </View>

        <SectionTitle title="模块掌握度" />
        <View style={{ paddingHorizontal: SPACE.lg, gap: SPACE.md }}>
          {moduleRows.map((row) => (
            <View key={row.module}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                <Txt size={FONT.sm}>{row.module}</Txt>
                <Txt size={FONT.xs} color={c.fgSubtle}>
                  {row.mastered}/{row.total}
                </Txt>
              </View>
              <Progress value={row.total ? row.mastered / row.total : 0} height={5} />
            </View>
          ))}
        </View>

        <Txt size={FONT.xs} color={c.fgSubtle} style={{ textAlign: 'center', marginTop: SPACE.xl }}>
          iFace for Android · 题库离线内置
        </Txt>
      </Screen>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
})
