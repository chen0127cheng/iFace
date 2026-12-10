import type { Difficulty, StudyStatus } from '@/types'
import { moduleHue } from '@/logic/moduleHue'
import { HUE, HUE_DARK } from '@/theme/tokens'
import { useIsDark } from '@/theme/tokens'

export const DIFFICULTY_TONE: Record<Difficulty, 'success' | 'warning' | 'danger'> = {
  1: 'success',
  2: 'warning',
  3: 'danger',
}

export function statusTone(status: StudyStatus): 'muted' | 'success' | 'warning' {
  if (status === 'mastered') return 'success'
  if (status === 'review') return 'warning'
  return 'muted'
}

export function useModuleColors(module: string) {
  const dark = useIsDark()
  const palette = dark ? HUE_DARK : HUE
  const hue = moduleHue(module)
  return palette[hue] ?? palette.blue
}
