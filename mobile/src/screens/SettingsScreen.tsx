import React from 'react'
import { Alert, Pressable, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAppStore } from '@/store/useAppStore'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import { DAILY_GOAL_DEFAULT, DAILY_GOAL_MAX, DAILY_GOAL_MIN } from '@/logic/studyLogic'
import type { ThemePreference } from '@/logic/studyLogic'
import { Button, Card, Screen, SegmentedControl, Txt } from '@/ui/kit'

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
]

const GOAL_PRESETS = [5, 10, 15, 20, 30]

export function SettingsScreen() {
  const c = useColors()
  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)
  const dailyGoal = useAppStore((s) => s.dailyGoal)
  const setDailyGoal = useAppStore((s) => s.setDailyGoal)
  const resetProgress = useAppStore((s) => s.resetProgress)
  const questionCount = useAppStore((s) => s.questions.length)

  const confirmReset = () =>
    Alert.alert(
      '清空学习进度',
      '将删除本机所有掌握状态、笔记和重点标记，题库本身不受影响。此操作无法撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认清空',
          style: 'destructive',
          onPress: () => {
            resetProgress()
            Alert.alert('已清空', '学习进度已重置')
          },
        },
      ],
    )

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={['bottom']}>
      <Screen edges={[]}>
        <View style={{ paddingHorizontal: SPACE.lg }}>
          <Txt size={FONT.sm} weight="600" color={c.fgMuted} style={{ marginTop: SPACE.lg }}>
            外观
          </Txt>
          <View style={{ marginTop: SPACE.sm }}>
            <SegmentedControl value={theme} onChange={setTheme} options={THEMES} />
          </View>

          <Txt size={FONT.sm} weight="600" color={c.fgMuted} style={{ marginTop: SPACE.xl }}>
            每日目标
          </Txt>
          <Card style={{ marginTop: SPACE.sm }}>
            <Txt size={FONT.xxl} weight="700">
              {dailyGoal}
              <Txt size={FONT.md} color={c.fgSubtle}>
                {' '}
                题 / 天
              </Txt>
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.md }}>
              {GOAL_PRESETS.filter((n) => n >= DAILY_GOAL_MIN && n <= DAILY_GOAL_MAX).map((n) => {
                const active = n === dailyGoal
                return (
                  <Pressable
                    key={n}
                    onPress={() => setDailyGoal(n)}
                    style={{
                      paddingHorizontal: SPACE.lg,
                      paddingVertical: 7,
                      borderRadius: RADIUS.pill,
                      borderWidth: 1,
                      borderColor: active ? c.accent : c.line,
                      backgroundColor: active ? c.accentMuted : 'transparent',
                    }}
                  >
                    <Txt size={FONT.sm} color={active ? c.accent : c.fgMuted} weight={active ? '600' : '400'}>
                      {n}
                    </Txt>
                  </Pressable>
                )
              })}
            </View>
            <Txt size={FONT.xs} color={c.fgSubtle} style={{ marginTop: SPACE.sm }}>
              默认 {DAILY_GOAL_DEFAULT} 题，可在 {DAILY_GOAL_MIN}–{DAILY_GOAL_MAX} 之间调整
            </Txt>
          </Card>

          <Txt size={FONT.sm} weight="600" color={c.fgMuted} style={{ marginTop: SPACE.xl }}>
            数据
          </Txt>
          <Card style={{ marginTop: SPACE.sm }}>
            <View style={styles.row}>
              <Txt size={FONT.md}>内置题库</Txt>
              <Txt size={FONT.sm} color={c.fgSubtle}>
                {questionCount} 道题
              </Txt>
            </View>
            <View style={[styles.row, { marginTop: SPACE.md }]}>
              <Txt size={FONT.md}>存储方式</Txt>
              <Txt size={FONT.sm} color={c.fgSubtle}>
                本机离线（AsyncStorage）
              </Txt>
            </View>
            <Button
              label="清空学习进度"
              variant="danger"
              size="sm"
              style={{ marginTop: SPACE.lg, alignSelf: 'flex-start' }}
              onPress={confirmReset}
            />
          </Card>

          <Txt size={FONT.sm} weight="600" color={c.fgMuted} style={{ marginTop: SPACE.xl }}>
            关于
          </Txt>
          <Card style={{ marginTop: SPACE.sm }}>
            <Txt size={FONT.md} weight="600">
              iFace for Android
            </Txt>
            <Txt size={FONT.sm} color={c.fgMuted} style={{ marginTop: 4, lineHeight: 20 }}>
              由 Web 版 iFace（React 19 + Vite）迁移而来的 React Native 原生应用。题库随包内置，
              学习进度、笔记与重点标记全部保存在本机，无需注册、不联网也可完整使用。
            </Txt>
          </Card>
        </View>
      </Screen>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
})
