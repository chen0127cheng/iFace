import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BankScreen } from '@/screens/BankScreen'
import { HomeScreen } from '@/screens/HomeScreen'
import { MeScreen } from '@/screens/MeScreen'
import { NotesScreen } from '@/screens/NotesScreen'
import { PracticeScreen } from '@/screens/PracticeScreen'
import { QuestionScreen } from '@/screens/QuestionScreen'
import { SettingsScreen } from '@/screens/SettingsScreen'
import { StarredScreen } from '@/screens/StarredScreen'
import { useColors } from '@/theme/tokens'
import { Icon } from '@/ui/Icon'
import type { RootStackParamList, TabKey, TabParamList } from './types'
import { TAB_META } from './types'

const Stack = createNativeStackNavigator<RootStackParamList>()
const Tab = createBottomTabNavigator<TabParamList>()

const TAB_ICONS: Record<TabKey, { idle: Parameters<typeof Icon>[0]['name']; active: Parameters<typeof Icon>[0]['name'] }> = {
  Home: { idle: 'home', active: 'home-filled' },
  Bank: { idle: 'library', active: 'library-filled' },
  Practice: { idle: 'practice', active: 'practice-filled' },
  Me: { idle: 'person', active: 'person-filled' },
}

function TabIcon({ tab, focused }: { tab: TabKey; focused: boolean }) {
  const c = useColors()
  const icon = TAB_ICONS[tab][focused ? 'active' : 'idle']
  return (
    <View style={styles.tabIcon}>
      <Icon name={icon} size={23} color={focused ? c.accent : c.fgSubtle} />
    </View>
  )
}

function Tabs() {
  const c = useColors()
  const insets = useSafeAreaInsets()
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.fgSubtle,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 56 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 6),
          paddingTop: 4,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarLabel: TAB_META[route.name as TabKey].title,
        tabBarIcon: ({ focused }) => <TabIcon tab={route.name as TabKey} focused={focused} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '概览' }} />
      <Tab.Screen name="Bank" component={BankScreen} options={{ title: '题库' }} />
      <Tab.Screen name="Practice" component={PracticeScreen} options={{ title: '练习' }} />
      <Tab.Screen name="Me" component={MeScreen} options={{ title: '我的' }} />
    </Tab.Navigator>
  )
}

export function AppNavigator() {
  const c = useColors()
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: c.canvas },
        headerTintColor: c.fg,
        headerTitleStyle: { fontSize: 16, fontWeight: '600' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: c.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="Question"
        component={QuestionScreen}
        options={{ headerShown: false, animation: 'slide_from_right' }}
      />
      <Stack.Screen name="Notes" component={NotesScreen} options={{ title: '我的笔记' }} />
      <Stack.Screen name="Starred" component={StarredScreen} options={{ title: '重点题' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: '设置' }} />
    </Stack.Navigator>
  )
}

const styles = StyleSheet.create({
  tabIcon: { alignItems: 'center', justifyContent: 'center' },
})
