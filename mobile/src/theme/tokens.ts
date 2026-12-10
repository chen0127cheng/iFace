/**
 * Design tokens, ported from `src/styles/tokens.css` of the web app so both builds look
 * the same: `bg-canvas`, `text-fg-muted`, `border-line`, `bg-accent` …
 *
 * Only the values the mobile screens need are listed; add a token here instead of
 * hard-coding a colour in a component.
 */
import { useColorScheme } from 'react-native'
import { useAppStore } from '@/store/useAppStore'

export interface ColorTokens {
  canvas: string
  surface: string
  surfaceMuted: string
  line: string
  lineStrong: string
  fg: string
  fgMuted: string
  fgSubtle: string
  accent: string
  accentFg: string
  accentMuted: string
  success: string
  successMuted: string
  warning: string
  warningMuted: string
  danger: string
  dangerMuted: string
  overlay: string
}

const light: ColorTokens = {
  canvas: '#f7f7f8',
  surface: '#ffffff',
  surfaceMuted: '#f1f2f4',
  line: '#e5e6ea',
  lineStrong: '#d3d5db',
  fg: '#1b1d22',
  fgMuted: '#5c606b',
  fgSubtle: '#8a8f99',
  accent: '#6366f1',
  accentFg: '#ffffff',
  accentMuted: '#eef0ff',
  success: '#10b981',
  successMuted: '#e7f8f1',
  warning: '#f59e0b',
  warningMuted: '#fdf3e2',
  danger: '#ef4444',
  dangerMuted: '#fdeceb',
  overlay: 'rgba(17, 18, 22, 0.45)',
}

const dark: ColorTokens = {
  canvas: '#0f1115',
  surface: '#171a21',
  surfaceMuted: '#1f232c',
  line: '#282d38',
  lineStrong: '#3a404d',
  fg: '#eceef2',
  fgMuted: '#a3a9b6',
  fgSubtle: '#767d8b',
  accent: '#8b8ff8',
  accentFg: '#12131a',
  accentMuted: '#232544',
  success: '#34d399',
  successMuted: '#13322a',
  warning: '#fbbf24',
  warningMuted: '#352b12',
  danger: '#f87171',
  dangerMuted: '#3a1f20',
  overlay: 'rgba(0, 0, 0, 0.6)',
}

/** Categorical module colours (`hue-*` tokens), used for module dots and tags. */
export const HUE: Record<string, { text: string; bg: string }> = {
  blue: { text: '#3b7cf6', bg: '#e8f0ff' },
  violet: { text: '#7c5cf6', bg: '#f0eaff' },
  pink: { text: '#e0508f', bg: '#fdebf3' },
  rose: { text: '#ef5468', bg: '#fdedef' },
  orange: { text: '#f08a24', bg: '#fdf0e2' },
  amber: { text: '#d79a04', bg: '#fdf6df' },
  green: { text: '#12a45f', bg: '#e4f7ec' },
  teal: { text: '#0f9e99', bg: '#e2f6f5' },
  cyan: { text: '#0b93c4', bg: '#e1f4fb' },
}

export const HUE_DARK: Record<string, { text: string; bg: string }> = {
  blue: { text: '#7aa8ff', bg: '#1b2436' },
  violet: { text: '#a99bff', bg: '#241f3a' },
  pink: { text: '#ff8cba', bg: '#361f2b' },
  rose: { text: '#ff8b99', bg: '#361f23' },
  orange: { text: '#ffb066', bg: '#33260f' },
  amber: { text: '#f2c14e', bg: '#332b12' },
  green: { text: '#4ade9b', bg: '#132b21' },
  teal: { text: '#4fd8d2', bg: '#0f2b2a' },
  cyan: { text: '#57c9ee', bg: '#0f2833' },
}

export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const
export const RADIUS = { sm: 8, md: 12, lg: 16, pill: 999 } as const
export const FONT = { xs: 11, sm: 12, md: 14, lg: 16, xl: 20, xxl: 26 } as const

/** Palette for the resolved light/dark theme, including the system appearance. */
export function useColors(): ColorTokens {
  const system = useColorScheme()
  const theme = useAppStore((s) => s.theme)
  const resolved = theme === 'system' ? (system === 'dark' ? 'dark' : 'light') : theme
  return resolved === 'dark' ? dark : light
}

export function useIsDark(): boolean {
  const system = useColorScheme()
  const theme = useAppStore((s) => s.theme)
  return theme === 'system' ? system === 'dark' : theme === 'dark'
}

export function useHueColors(): Record<string, { text: string; bg: string }> {
  return useIsDark() ? HUE_DARK : HUE
}
