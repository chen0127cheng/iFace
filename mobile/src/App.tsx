/**
 * Root of the Android app.
 *
 * Wires the persisted store, the light/dark palette (which also drives the Android system
 * bars and the navigator theme), and the `NavigationContainer`.
 */
import React, { useEffect, useState } from 'react'
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native'
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { AppNavigator } from '@/navigation/AppNavigator'
import { linking } from '@/navigation/linking'
import { useAppStore } from '@/store/useAppStore'
import { useColors } from '@/theme/tokens'
import { Txt } from '@/ui/kit'

function useNavigatorTheme(): Theme {
  const c = useColors()
  const system = useColorScheme()
  const preference = useAppStore((s) => s.theme)
  const dark = preference === 'system' ? system === 'dark' : preference === 'dark'
  const base = dark ? DarkTheme : DefaultTheme
  return {
    ...base,
    dark,
    colors: {
      ...base.colors,
      primary: c.accent,
      background: c.canvas,
      card: c.surface,
      text: c.fg,
      border: c.line,
      notification: c.accent,
    },
  }
}

function BootScreen() {
  const c = useColors()
  return (
    <View style={[styles.boot, { backgroundColor: c.canvas }]}>
      <Txt size={22} weight="700" color={c.accent}>
        iFace
      </Txt>
      <Txt size={13} color={c.fgMuted} style={{ marginTop: 6 }}>
        正在载入本地题库…
      </Txt>
    </View>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  )
}

function AppContent() {
  const ready = useAppStore((s) => s.ready)
  const init = useAppStore((s) => s.init)
  const theme = useNavigatorTheme()
  const colors = useColors()
  const [failed, setFailed] = useState<string | null>(null)

  useEffect(() => {
    init().catch((error: unknown) => setFailed(String(error)))
  }, [init])

  if (failed) {
    return (
      <View style={[styles.boot, { backgroundColor: colors.canvas }]}>
        <Txt size={16} weight="600">
          本地题库载入失败
        </Txt>
        <Txt size={12} color={colors.fgMuted} style={{ marginTop: 8, textAlign: 'center' }}>
          {failed}
        </Txt>
      </View>
    )
  }

  if (!ready) return <BootScreen />

  return (
    <>
      <StatusBar
        barStyle={theme.dark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.canvas}
      />
      <NavigationContainer theme={theme} linking={linking}>
        <AppNavigator />
      </NavigationContainer>
    </>
  )
}

const styles = StyleSheet.create({
  boot: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
})
