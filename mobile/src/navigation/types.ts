/**
 * App navigation.
 *
 * Bottom tabs hold the four destinations the prep flow needs; the question detail opens as a
 * stack screen on top of whichever tab it came from, so going back returns to the same list.
 */
export type TabParamList = {
  Home: undefined
  Bank: { module?: string } | undefined
  Practice: { mode?: string; module?: string } | undefined
  Me: undefined
}

export type RootStackParamList = {
  Tabs: undefined
  Question: { id: string; ids?: string[] }
  Notes: undefined
  Starred: undefined
  Settings: undefined
}

export type TabKey = keyof TabParamList

export const TAB_META: Record<TabKey, { title: string }> = {
  Home: { title: '概览' },
  Bank: { title: '题库' },
  Practice: { title: '练习' },
  Me: { title: '我的' },
}

export type RootStackNavigation = import('@react-navigation/native-stack').NativeStackNavigationProp<RootStackParamList>
