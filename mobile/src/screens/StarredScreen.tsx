import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React, { useMemo } from 'react'
import { FlatList, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { RootStackParamList } from '@/navigation/types'
import { useAppStore } from '@/store/useAppStore'
import { SPACE, useColors } from '@/theme/tokens'
import { Button, Empty, ScreenHeader } from '@/ui/kit'
import { QuestionRow } from '@/ui/rows'

type Nav = NativeStackNavigationProp<RootStackParamList>

export function StarredScreen() {
  const c = useColors()
  const navigation = useNavigation<Nav>()
  const questions = useAppStore((s) => s.questions)
  const flags = useAppStore((s) => s.flags)
  const records = useAppStore((s) => s.records)

  const starred = useMemo(
    () => questions.filter((q) => flags[q.id]?.starred),
    [questions, flags],
  )
  const ids = starred.map((q) => q.id)

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={['bottom']}>
      <FlatList
        data={starred}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: SPACE.xxl }}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="重点题"
              subtitle={`${starred.length} 道题已标星`}
              right={
                ids.length > 0 ? (
                  <Button
                    label="练习"
                    size="sm"
                    variant="secondary"
                    onPress={() => navigation.navigate('Question', { id: ids[0], ids })}
                  />
                ) : undefined
              }
            />
          </View>
        }
        ListEmptyComponent={
          <Empty title="还没有重点题" description="在题目详情页点右上角的星标，就能把题目收藏到这里" />
        }
        renderItem={({ item }) => (
          <QuestionRow
            question={item}
            status={records[item.id]?.status ?? 'unlearned'}
            starred
            showModule
            onPress={() => navigation.navigate('Question', { id: item.id, ids })}
          />
        )}
      />
    </SafeAreaView>
  )
}
