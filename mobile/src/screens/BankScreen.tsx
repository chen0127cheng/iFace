import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { CompositeNavigationProp } from '@react-navigation/native'
import React, { useMemo, useState } from 'react'
import { FlatList, Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { applyFilters, moduleStats, type SortKey } from '@/logic/questions'
import type { RootStackParamList, TabParamList } from '@/navigation/types'
import { useAppStore } from '@/store/useAppStore'
import { FONT, SPACE, useColors } from '@/theme/tokens'
import type { Difficulty, StudyStatus } from '@/types'
import { DIFFICULTY_LABELS, STATUS_LABELS } from '@/types'
import { Chip, Empty, IconButton, Row, ScreenHeader, SearchField, SegmentedControl, Txt } from '@/ui/kit'
import { Icon } from '@/ui/Icon'
import { QuestionRow } from '@/ui/rows'

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Bank'>,
  NativeStackNavigationProp<RootStackParamList>
>

export function BankScreen() {
  const c = useColors()
  const navigation = useNavigation<Nav>()
  const route = useRoute<RouteProp<TabParamList, 'Bank'>>()
  const questions = useAppStore((s) => s.questions)
  const records = useAppStore((s) => s.records)
  const flags = useAppStore((s) => s.flags)

  const [module, setModule] = useState<string | null>(route.params?.module ?? null)
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const [status, setStatus] = useState<StudyStatus | null>(null)
  const [starredOnly, setStarredOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('default')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const modules = useMemo(() => moduleStats(questions, records), [questions, records])

  const filtered = useMemo(
    () =>
      applyFilters(
        questions,
        {
          modules: module ? [module] : [],
          difficulties: difficulty ? [difficulty] : [],
          statuses: status ? [status] : [],
          starredOnly,
          search,
        },
        records,
        flags,
        sort,
      ),
    [questions, module, difficulty, status, starredOnly, search, records, flags, sort],
  )

  const filtersActive = Boolean(difficulty || status || starredOnly)
  const activeLabel = module ?? '全部模块'

  const openQuestion = (id: string) =>
    navigation.navigate('Question', { id, ids: filtered.slice(0, 200).map((q) => q.id) })

  const header = (
    <View>
      <ScreenHeader
        title="题库"
        subtitle={`${questions.length} 道题 · ${modules.length} 个模块`}
        right={
          <IconButton
            icon="filter"
            accessibilityLabel="筛选"
            color={filtersActive ? c.accent : c.fg}
            onPress={() => setFiltersOpen((v) => !v)}
          />
        }
      />
      <View style={{ paddingHorizontal: SPACE.lg }}>
        <SearchField value={search} onChange={setSearch} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: SPACE.lg, gap: 6, paddingVertical: SPACE.md }}
      >
        <Chip label="全部" active={!module} onPress={() => setModule(null)} />
        {modules.map((m) => (
          <Chip
            key={m.module}
            label={`${m.module} ${m.total}`}
            active={module === m.module}
            onPress={() => setModule(module === m.module ? null : m.module)}
          />
        ))}
      </ScrollView>

      {filtersOpen ? (
        <View style={{ paddingHorizontal: SPACE.lg, gap: SPACE.sm, paddingBottom: SPACE.sm }}>
          <Row gap={6}>
            <Txt size={FONT.xs} color={c.fgSubtle} style={{ width: 36 }}>
              难度
            </Txt>
            {([1, 2, 3] as Difficulty[]).map((d) => (
              <Chip
                key={d}
                label={DIFFICULTY_LABELS[d]}
                active={difficulty === d}
                onPress={() => setDifficulty(difficulty === d ? null : d)}
              />
            ))}
          </Row>
          <Row gap={6}>
            <Txt size={FONT.xs} color={c.fgSubtle} style={{ width: 36 }}>
              状态
            </Txt>
            {(['unlearned', 'review', 'mastered'] as StudyStatus[]).map((s) => (
              <Chip
                key={s}
                label={STATUS_LABELS[s]}
                active={status === s}
                onPress={() => setStatus(status === s ? null : s)}
              />
            ))}
            <Chip
              label="重点题"
              active={starredOnly}
              onPress={() => setStarredOnly((v) => !v)}
            />
          </Row>
          <SegmentedControl
            value={sort}
            onChange={setSort}
            options={[
              { value: 'default', label: '默认' },
              { value: 'difficulty-asc', label: '难度↑' },
              { value: 'difficulty-desc', label: '难度↓' },
            ]}
          />
        </View>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: SPACE.lg,
          paddingTop: SPACE.xs,
          paddingBottom: SPACE.xs,
        }}
      >
        <Txt size={FONT.xs} color={c.fgSubtle}>
          {activeLabel} · {filtered.length} 题
        </Txt>
        <Pressable
          onPress={() => navigation.navigate('Practice', { mode: 'all', module: module ?? undefined })}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
        >
          <Icon name="practice" size={14} color={c.accent} />
          <Txt size={FONT.sm} color={c.accent} weight="500">
            练习本列表
          </Txt>
        </Pressable>
      </View>
    </View>
  )

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={['top']}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Empty title="没有符合条件的题目" description="换一个模块或清空筛选条件试试" />
        }
        renderItem={({ item }) => (
          <QuestionRow
            question={item}
            status={records[item.id]?.status ?? 'unlearned'}
            starred={flags[item.id]?.starred}
            onPress={() => openQuestion(item.id)}
            showModule={!module}
          />
        )}
        contentContainerStyle={{ paddingBottom: SPACE.xxl }}
        initialNumToRender={14}
        windowSize={11}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
      />
    </SafeAreaView>
  )
}

