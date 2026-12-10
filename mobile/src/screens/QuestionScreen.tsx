import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { nextIdIn, prevIdIn } from '@/logic/practice'
import { plainText } from '@/logic/questions'
import { buildStatusRecord } from '@/logic/studyLogic'
import type { RootStackParamList } from '@/navigation/types'
import { useAppStore } from '@/store/useAppStore'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import type { StudyStatus } from '@/types'
import { Icon } from '@/ui/Icon'
import { Markdown } from '@/ui/Markdown'
import { Button, Card, IconButton, Row, Txt } from '@/ui/kit'
import { DifficultyTag, ModuleDot, StatusTag } from '@/ui/rows'
import { useModuleColors } from '@/ui/tone'

type Nav = NativeStackNavigationProp<RootStackParamList>

/**
 * Question detail + practice loop.
 *
 * Mirrors the web app's question page: answer first, then reveal the reference answer, then
 * mark mastery. `?ids=` (kept in the route params) is the practice list, so next/previous
 * walks the same order the user started from.
 */
export function QuestionScreen() {
  const c = useColors()
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<Nav>()
  const route = useRoute<RouteProp<RootStackParamList, 'Question'>>()
  const { id, ids } = route.params

  const question = useAppStore((s) => s.byId.get(id))
  const status = useAppStore((s) => s.records[id]?.status ?? 'unlearned')
  const starred = useAppStore((s) => s.flags[id]?.starred === true)
  const note = useAppStore((s) => s.notes[id])
  const setStatus = useAppStore((s) => s.setStatus)
  const toggleStar = useAppStore((s) => s.toggleStar)
  const saveNote = useAppStore((s) => s.saveNote)
  const incrementStreak = useAppStore((s) => s.incrementStreak)
  const moduleColors = useModuleColors(question?.module ?? '')

  const [revealed, setRevealed] = useState(false)
  const [answerDraft, setAnswerDraft] = useState('')
  const [noteDraft, setNoteDraft] = useState(note?.content ?? '')
  const [editingNote, setEditingNote] = useState(false)
  const [answerOnly, setAnswerOnly] = useState(false)
  const scrollRef = useRef<ScrollView>(null)
  const countedThisVisit = useRef(false)

  const sessionIds = useMemo(() => ids ?? [], [ids])
  const position = sessionIds.length ? sessionIds.indexOf(id) : -1

  // A new question resets the per-question UI.
  useEffect(() => {
    countedThisVisit.current = false
    setRevealed(false)
    setAnswerOnly(false)
    setEditingNote(false)
    setAnswerDraft('')
    setNoteDraft(useAppStore.getState().notes[id]?.content ?? '')
    scrollRef.current?.scrollTo({ y: 0, animated: false })
  }, [id])

  const go = useCallback(
    (targetId: string | null) => {
      if (!targetId) return
      navigation.setParams({ id: targetId, ids: sessionIds })
    },
    [navigation, sessionIds],
  )

  const mark = (next: StudyStatus) => {
    if (!question) return
    const firstMark = status === 'unlearned'
    const record = buildStatusRecord(
      useAppStore.getState().records[question.id],
      question.id,
      next,
      countedThisVisit.current,
      Date.now(),
    )
    countedThisVisit.current = true
    setStatus(question.id, next, record)
    if (firstMark) incrementStreak()
    go(nextIdIn(sessionIds, question.id))
  }

  if (!question) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: c.canvas,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Txt>题目不存在或已被删除</Txt>
        <Button
          label="返回"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 16 }}
        />
      </View>
    )
  }

  if (answerOnly) {
    return (
      <View style={{ flex: 1, backgroundColor: c.canvas, paddingTop: insets.top }}>
        <Row style={{ justifyContent: 'space-between', paddingHorizontal: SPACE.lg, height: 48 }}>
          <Txt size={FONT.sm} color={c.fgMuted}>
            {position >= 0 ? `${position + 1} / ${sessionIds.length}` : '参考答案'}
          </Txt>
          <Button
            label="收起"
            size="sm"
            variant="ghost"
            icon="chevron-down"
            onPress={() => setAnswerOnly(false)}
          />
        </Row>
        <ScrollView contentContainerStyle={{ padding: SPACE.lg, paddingBottom: insets.bottom + 32 }}>
          <Txt size={FONT.lg} weight="700" style={{ lineHeight: 26, marginBottom: SPACE.md }}>
            {plainText(question.question)}
          </Txt>
          <Markdown markdown={question.answer} selectable />
        </ScrollView>
      </View>
    )
  }

  const saveCurrentNote = () => {
    saveNote(question.id, noteDraft)
    setEditingNote(false)
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: SPACE.sm,
          height: 48,
        }}
      >
        <IconButton
          icon="chevron-left"
          accessibilityLabel="返回"
          onPress={() => navigation.goBack()}
          size={22}
        />
        <View style={{ flex: 1, alignItems: 'center' }}>
          {position >= 0 ? (
            <Txt size={FONT.sm} color={c.fgMuted}>
              {position + 1} / {sessionIds.length}
            </Txt>
          ) : null}
        </View>
        <IconButton
          icon={starred ? 'star-filled' : 'star'}
          accessibilityLabel={starred ? '取消重点' : '标记重点'}
          color={starred ? c.warning : c.fg}
          onPress={() => toggleStar(question.id)}
        />
        <IconButton
          icon="note"
          accessibilityLabel="笔记"
          color={editingNote || note ? c.accent : c.fg}
          onPress={() => setEditingNote((v) => !v)}
        />
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: SPACE.xl }}
        keyboardShouldPersistTaps="handled"
      >
        <Row gap={6} style={{ marginTop: SPACE.xs }}>
          <ModuleDot module={question.module} />
          <Txt size={FONT.sm} color={moduleColors.text} weight="500">
            {question.module}
          </Txt>
          <DifficultyTag difficulty={question.difficulty} />
          <StatusTag status={status} />
        </Row>

        <Txt size={FONT.xl} weight="700" style={{ marginTop: SPACE.sm, lineHeight: 30 }}>
          {plainText(question.question)}
        </Txt>

        {question.tags.length > 0 ? (
          <Row gap={6} style={{ marginTop: SPACE.sm, flexWrap: 'wrap' }}>
            {question.tags.slice(0, 6).map((tag) => (
              <Txt key={tag} size={FONT.xs} color={c.fgSubtle}>
                #{tag}
              </Txt>
            ))}
          </Row>
        ) : null}

        {editingNote ? (
          <Card style={{ marginTop: SPACE.lg }}>
            <Txt size={FONT.sm} weight="600" color={c.fgMuted}>
              我的笔记
            </Txt>
            <TextInput
              value={noteDraft}
              onChangeText={setNoteDraft}
              multiline
              autoFocus
              placeholder="写下你的理解、例子、面试时的表达方式…"
              placeholderTextColor={c.fgSubtle}
              style={{
                marginTop: SPACE.sm,
                minHeight: 110,
                fontSize: FONT.md,
                lineHeight: 21,
                color: c.fg,
                textAlignVertical: 'top',
              }}
            />
            <Row style={{ justifyContent: 'flex-end', gap: SPACE.sm, marginTop: SPACE.sm }}>
              {note ? (
                <Button
                  label="删除"
                  size="sm"
                  variant="danger"
                  onPress={() =>
                    Alert.alert('删除笔记', '确定删除这道题的笔记吗？', [
                      { text: '取消', style: 'cancel' },
                      {
                        text: '删除',
                        style: 'destructive',
                        onPress: () => {
                          saveNote(question.id, '')
                          setNoteDraft('')
                          setEditingNote(false)
                        },
                      },
                    ])
                  }
                />
              ) : null}
              <Button label="保存" size="sm" icon="check" onPress={saveCurrentNote} />
            </Row>
          </Card>
        ) : note ? (
          <Pressable onPress={() => setEditingNote(true)}>
            <Card
              style={{ marginTop: SPACE.lg, backgroundColor: c.accentMuted, borderColor: c.accentMuted }}
            >
              <Txt size={FONT.xs} weight="600" color={c.accent}>
                我的笔记
              </Txt>
              <Txt size={FONT.sm} style={{ marginTop: 4 }} numberOfLines={4}>
                {note.content}
              </Txt>
            </Card>
          </Pressable>
        ) : null}

        <View style={{ marginTop: SPACE.xl }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt size={FONT.lg} weight="600">
              参考答案
            </Txt>
            {!revealed ? (
              <Txt size={FONT.xs} color={c.fgSubtle}>
                先自己说一遍，再展开
              </Txt>
            ) : null}
          </Row>
          <View
            style={{
              marginTop: SPACE.sm,
              backgroundColor: c.surface,
              borderRadius: RADIUS.lg,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.line,
              padding: SPACE.lg,
            }}
          >
            {revealed ? (
              <Markdown markdown={question.answer} selectable />
            ) : (
              <View style={{ alignItems: 'center', paddingVertical: SPACE.xl }}>
                <View style={{ opacity: 0.5 }}>
                  <Icon name="chevron-down" size={20} color={c.fgSubtle} />
                </View>
                <Txt size={FONT.sm} color={c.fgMuted} style={{ marginTop: SPACE.sm }}>
                  答案已隐藏
                </Txt>
                <Button
                  label="显示答案"
                  variant="secondary"
                  style={{ marginTop: SPACE.md }}
                  onPress={() => setRevealed(true)}
                />
              </View>
            )}
          </View>
        </View>

        {!revealed ? (
          <View style={{ marginTop: SPACE.lg }}>
            <Txt size={FONT.sm} weight="600" color={c.fgMuted}>
              我的作答（可选，仅本地保存）
            </Txt>
            <TextInput
              value={answerDraft}
              onChangeText={setAnswerDraft}
              multiline
              placeholder="用面试口述的方式写下来…"
              placeholderTextColor={c.fgSubtle}
              style={{
                marginTop: SPACE.sm,
                minHeight: 96,
                backgroundColor: c.surface,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.line,
                borderRadius: RADIUS.md,
                padding: SPACE.md,
                fontSize: FONT.md,
                lineHeight: 21,
                color: c.fg,
                textAlignVertical: 'top',
              }}
            />
          </View>
        ) : null}
      </ScrollView>

      <View
        style={{
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.line,
          backgroundColor: c.surface,
          paddingHorizontal: SPACE.md,
          paddingTop: SPACE.md,
          paddingBottom: Math.max(insets.bottom, SPACE.md),
        }}
      >
        <Row gap={SPACE.sm}>
          <Button
            label="上一题"
            variant="ghost"
            size="sm"
            icon="chevron-left"
            disabled={position < 0}
            onPress={() => go(prevIdIn(sessionIds, id))}
            style={{ flex: 1 }}
          />
          {revealed ? (
            <Button
              label="再看答案"
              variant="ghost"
              size="sm"
              onPress={() => setAnswerOnly(true)}
              style={{ flex: 1 }}
            />
          ) : (
            <Button
              label="显示答案"
              variant="secondary"
              size="sm"
              onPress={() => setRevealed(true)}
              style={{ flex: 1 }}
            />
          )}
          <Button
            label="没掌握"
            variant="secondary"
            size="sm"
            onPress={() => mark('review')}
            style={{ flex: 1 }}
          />
          <Button
            label="已掌握"
            size="sm"
            icon="check"
            onPress={() => mark('mastered')}
            style={{ flex: 1 }}
          />
          <Button
            label="下一题"
            variant="ghost"
            size="sm"
            icon="chevron-right"
            disabled={position < 0}
            onPress={() => go(nextIdIn(sessionIds, id))}
            style={{ flex: 1 }}
          />
        </Row>
        <Txt size={10} color={c.fgSubtle} style={{ textAlign: 'center', marginTop: 6 }}>
          {position >= 0
            ? `第 ${position + 1} / ${sessionIds.length} 题 · 学习记录仅保存在本机`
            : '学习记录仅保存在本机'}
        </Txt>
      </View>
    </View>
  )
}
