import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React, { useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { plainText } from '@/logic/questions'
import type { RootStackParamList } from '@/navigation/types'
import { useAppStore } from '@/store/useAppStore'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import { Empty, ScreenHeader, SearchField, Txt } from '@/ui/kit'
import { DifficultyTag, ModuleDot } from '@/ui/rows'

type Nav = NativeStackNavigationProp<RootStackParamList>

export function NotesScreen() {
  const c = useColors()
  const navigation = useNavigation<Nav>()
  const notes = useAppStore((s) => s.notes)
  const byId = useAppStore((s) => s.byId)
  const [search, setSearch] = useState('')

  const items = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return Object.values(notes)
      .map((note) => ({ note, question: byId.get(note.questionId) }))
      .filter((item) => item.question !== undefined)
      .filter(
        (item) =>
          !keyword ||
          item.note.content.toLowerCase().includes(keyword) ||
          (item.question?.question.toLowerCase().includes(keyword) ?? false),
      )
      .sort((a, b) => b.note.updatedAt - a.note.updatedAt)
  }, [notes, byId, search])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={['bottom']}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.note.questionId}
        contentContainerStyle={{ paddingBottom: SPACE.xxl }}
        ListHeaderComponent={
          <View>
            <ScreenHeader title="我的笔记" subtitle={`${items.length} 条笔记`} />
            <View style={{ paddingHorizontal: SPACE.lg, paddingBottom: SPACE.sm }}>
              <SearchField value={search} onChange={setSearch} placeholder="搜索笔记内容" />
            </View>
          </View>
        }
        ListEmptyComponent={
          notes && Object.keys(notes).length > 0 ? (
            <Empty title="没有匹配的笔记" />
          ) : (
            <Empty title="还没有笔记" description="在题目详情页点右上角的笔记图标，就能写下自己的理解" />
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('Question', { id: item.note.questionId })}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: c.surface,
                borderColor: c.line,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <ModuleDot module={item.question?.module ?? ''} />
              <Txt size={FONT.xs} color={c.fgSubtle}>
                {item.question?.module}
              </Txt>
              {item.question ? <DifficultyTag difficulty={item.question.difficulty} /> : null}
              <Txt size={FONT.xs} color={c.fgSubtle} style={{ marginLeft: 'auto' }}>
                {new Date(item.note.updatedAt).toLocaleDateString('zh-CN')}
              </Txt>
            </View>
            <Txt size={FONT.md} weight="500" style={{ marginTop: 6 }} numberOfLines={2}>
              {plainText(item.question?.question ?? '')}
            </Txt>
            <Txt size={FONT.sm} color={c.fgMuted} style={{ marginTop: 6 }} numberOfLines={4}>
              {item.note.content}
            </Txt>
          </Pressable>
        )}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: SPACE.lg,
    marginBottom: SPACE.sm,
    borderRadius: RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: SPACE.md,
  },
})
