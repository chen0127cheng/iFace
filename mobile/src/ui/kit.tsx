/**
 * v1.5-style UI kit for mobile: Button, Card, Tag, Progress, Screen, SectionTitle, Empty,
 * SegmentedControl, SearchField, Chip. Mirrors `src/ui/` of the web app (tokens, sizes,
 * radii) but built from plain RN primitives.
 */
import React, { type ReactNode } from 'react'
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { FONT, RADIUS, SPACE, useColors } from '@/theme/tokens'
import { Icon, type IconName } from './Icon'

// ─── Text ─────────────────────────────────────────────────────────────────────

export function Txt({
  children,
  size = FONT.md,
  weight = '400',
  color,
  style,
  numberOfLines,
}: {
  children: ReactNode
  size?: number
  weight?: TextStyle['fontWeight']
  color?: string
  style?: StyleProp<TextStyle>
  numberOfLines?: number
}) {
  const c = useColors()
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[{ fontSize: size, fontWeight: weight, color: color ?? c.fg }, style]}
    >
      {children}
    </Text>
  )
}

// ─── Button ───────────────────────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  size = 'md',
  style,
}: {
  label: string
  onPress?: () => void
  variant?: ButtonVariant
  icon?: IconName
  disabled?: boolean
  loading?: boolean
  size?: 'sm' | 'md'
  style?: StyleProp<ViewStyle>
}) {
  const c = useColors()
  const bg =
    variant === 'primary'
      ? c.accent
      : variant === 'secondary'
        ? c.surfaceMuted
        : variant === 'danger'
          ? c.dangerMuted
          : 'transparent'
  const fg =
    variant === 'primary' ? c.accentFg : variant === 'danger' ? c.danger : c.fg
  const height = size === 'sm' ? 34 : 46

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          height,
          opacity: disabled ? 0.45 : pressed ? 0.82 : 1,
          paddingHorizontal: size === 'sm' ? SPACE.md : SPACE.lg,
        },
        variant === 'ghost' && { borderWidth: 1, borderColor: c.line },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <>
          {icon ? <Icon name={icon} size={size === 'sm' ? 16 : 18} color={fg} /> : null}
          <Text
            style={{
              color: fg,
              fontSize: size === 'sm' ? FONT.sm : FONT.md,
              fontWeight: '600',
              marginLeft: icon ? 6 : 0,
            }}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  )
}

/** An icon-only round or square button, used in headers and rows. */
export function IconButton({
  icon,
  onPress,
  color,
  size = 20,
  hitSlop = 10,
  accessibilityLabel,
}: {
  icon: IconName
  onPress?: () => void
  color?: string
  size?: number
  hitSlop?: number
  accessibilityLabel: string
}) {
  const c = useColors()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={hitSlop}
      onPress={onPress}
      style={({ pressed }) => [
        { padding: 8, borderRadius: RADIUS.sm, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Icon name={icon} size={size} color={color ?? c.fg} />
    </Pressable>
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────

export function Card({
  children,
  style,
  onPress,
  padded = true,
  accessibilityLabel,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  onPress?: () => void
  padded?: boolean
  accessibilityLabel?: string
}) {
  const c = useColors()
  const base: StyleProp<ViewStyle> = [
    {
      backgroundColor: c.surface,
      borderRadius: RADIUS.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.line,
      padding: padded ? SPACE.lg : 0,
    },
    style,
  ]
  if (!onPress) return <View style={base}>{children}</View>
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1 }]}
    >
      {children}
    </Pressable>
  )
}

// ─── Tag ──────────────────────────────────────────────────────────────────────

export function Tag({
  label,
  color,
  bg,
  size = FONT.xs,
}: {
  label: string
  color?: string
  bg?: string
  size?: number
}) {
  const c = useColors()
  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: RADIUS.pill,
        backgroundColor: bg ?? c.surfaceMuted,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ fontSize: size, color: color ?? c.fgMuted, fontWeight: '500' }}>{label}</Text>
    </View>
  )
}

// ─── Progress ────────────────────────────────────────────────────────────────

export function Progress({
  value,
  color,
  height = 6,
  style,
}: {
  /** 0..1 */
  value: number
  color?: string
  height?: number
  style?: StyleProp<ViewStyle>
}) {
  const c = useColors()
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
  return (
    <View
      style={[
        { height, borderRadius: height / 2, backgroundColor: c.surfaceMuted, overflow: 'hidden' },
        style,
      ]}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          height: '100%',
          borderRadius: height / 2,
          backgroundColor: color ?? c.accent,
        }}
      />
    </View>
  )
}

// ─── Screen scaffold ─────────────────────────────────────────────────────────

export function Screen({
  children,
  scroll = true,
  style,
  contentStyle,
  edges = ['bottom'],
  bottomPadding = 24,
}: {
  children: ReactNode
  scroll?: boolean
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
  edges?: ('top' | 'bottom')[]
  bottomPadding?: number
}) {
  const c = useColors()
  const insets = useSafeAreaInsets()
  const padTop = edges.includes('top') ? insets.top : 0
  const padBottom = edges.includes('bottom') ? insets.bottom + bottomPadding : bottomPadding

  if (!scroll) {
    return (
      <View style={[{ flex: 1, backgroundColor: c.canvas, paddingTop: padTop }, style]}>
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      </View>
    )
  }

  return (
    <ScrollView
      style={[{ flex: 1, backgroundColor: c.canvas }, style]}
      contentContainerStyle={[{ paddingTop: padTop, paddingBottom: padBottom }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {children}
    </ScrollView>
  )
}

/** Large screen title with an optional right-hand action, used at the top of scroll screens. */
export function ScreenHeader({
  title,
  subtitle,
  right,
}: {
  title: string
  subtitle?: string
  right?: ReactNode
}) {
  const c = useColors()
  return (
    <View
      style={{
        paddingHorizontal: SPACE.lg,
        paddingTop: SPACE.md,
        paddingBottom: SPACE.md,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <View style={{ flex: 1 }}>
        <Txt size={FONT.xxl} weight="700">
          {title}
        </Txt>
        {subtitle ? (
          <Txt size={FONT.sm} color={c.fgMuted} style={{ marginTop: 2 }}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  )
}

export function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string
  action?: string
  onAction?: () => void
}) {
  const c = useColors()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACE.lg,
        marginTop: SPACE.xl,
        marginBottom: SPACE.sm,
      }}
    >
      <Txt size={FONT.lg} weight="600">
        {title}
      </Txt>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ fontSize: FONT.sm, color: c.accent, fontWeight: '500' }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export function Empty({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  const c = useColors()
  return (
    <View style={{ alignItems: 'center', paddingVertical: SPACE.xxl * 1.5, paddingHorizontal: SPACE.xl }}>
      <Txt size={FONT.lg} weight="600">
        {title}
      </Txt>
      {description ? (
        <Txt size={FONT.md} color={c.fgMuted} style={{ marginTop: 6, textAlign: 'center' }}>
          {description}
        </Txt>
      ) : null}
      {action ? <View style={{ marginTop: SPACE.lg }}>{action}</View> : null}
    </View>
  )
}

// ─── Controls ────────────────────────────────────────────────────────────────

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  const c = useColors()
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: c.surfaceMuted,
        borderRadius: RADIUS.md,
        padding: 3,
      }}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={{
              flex: 1,
              paddingVertical: 7,
              borderRadius: RADIUS.sm,
              backgroundColor: active ? c.surface : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontSize: FONT.sm,
                fontWeight: active ? '600' : '500',
                color: active ? c.fg : c.fgMuted,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function Chip({
  label,
  active,
  onPress,
  color,
  bg,
}: {
  label: string
  active?: boolean
  onPress: () => void
  color?: string
  bg?: string
}) {
  const c = useColors()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(active) }}
      style={({ pressed }) => ({
        paddingHorizontal: SPACE.md,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
        borderWidth: 1,
        borderColor: active ? (color ?? c.accent) : c.line,
        backgroundColor: active ? (bg ?? c.accentMuted) : c.surface,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          fontSize: FONT.sm,
          fontWeight: active ? '600' : '400',
          color: active ? (color ?? c.accent) : c.fgMuted,
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}

export function SearchField({
  value,
  onChange,
  placeholder = '搜索题目、标签、模块',
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  const c = useColors()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: c.surfaceMuted,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACE.md,
        height: 42,
      }}
    >
      <Icon name="search" size={17} color={c.fgSubtle} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.fgSubtle}
        returnKeyType="search"
        style={{
          flex: 1,
          marginLeft: SPACE.sm,
          fontSize: FONT.md,
          color: c.fg,
          paddingVertical: 0,
        }}
      />
      {value ? <IconButton icon="close" size={16} color={c.fgSubtle} onPress={() => onChange('')} accessibilityLabel="清空搜索" /> : null}
    </View>
  )
}

export function Row({
  children,
  style,
  gap = SPACE.sm,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  gap?: number
}) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>
  )
}

export const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
  },
})
