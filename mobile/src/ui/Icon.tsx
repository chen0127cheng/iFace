/**
 * Hand-drawn vector icons on top of `react-native-svg`.
 *
 * The web build uses `lucide-react`. Adding the RN port plus `@react-native-vector-icons/*`
 * would mean another native asset step for a handful of glyphs, so the icons the app
 * actually uses are drawn here with the same 24×24 stroke geometry.
 */
import React from 'react'
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg'

export type IconName =
  | 'home'
  | 'home-filled'
  | 'library'
  | 'library-filled'
  | 'practice'
  | 'practice-filled'
  | 'person'
  | 'person-filled'
  | 'star'
  | 'star-filled'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'search'
  | 'check'
  | 'book'
  | 'flame'
  | 'sun'
  | 'moon'
  | 'settings'
  | 'note'
  | 'shuffle'
  | 'filter'
  | 'close'
  | 'trash'

export const HEIGHT_TAB_BAR = 58

interface IconProps {
  name: IconName
  size?: number
  color?: string
  strokeWidth?: number
  fill?: string
}

export function Icon({ name, size = 22, color = '#1b1d22', strokeWidth = 1.9 }: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  }

  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 10.5 12 3l9 7.5" {...common} />
          <Path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" {...common} />
          <Path d="M9.5 21v-6h5v6" {...common} />
        </Svg>
      )
    case 'home-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"
            fill={color}
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path d="M9.5 21v-6h5v6" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" fill="none" />
        </Svg>
      )
    case 'library':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="3" y="4" width="18" height="16" rx="2" {...common} />
          <Line x1="3" y1="9" x2="21" y2="9" {...common} />
          <Line x1="9" y1="9" x2="9" y2="20" {...common} />
        </Svg>
      )
    case 'library-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="3" y="4" width="18" height="16" rx="2" fill={color} stroke="none" />
          <Line x1="3" y1="9" x2="21" y2="9" stroke="#fff" strokeWidth={2} />
          <Line x1="9" y1="9" x2="9" y2="20" stroke="#fff" strokeWidth={2} />
        </Svg>
      )
    case 'practice':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="9" {...common} />
          <Polyline points="10 8.5 16 12 10 15.5 10 8.5" {...common} />
        </Svg>
      )
    case 'practice-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="9" fill={color} />
          <Polyline points="10 8.5 16 12 10 15.5 10 8.5" fill="#fff" stroke="#fff" />
        </Svg>
      )
    case 'person':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="8" r="4" {...common} />
          <Path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" {...common} />
        </Svg>
      )
    case 'person-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="8" r="4.2" fill={color} />
          <Path d="M4.2 20.5c1.1-4 4.2-6.3 7.8-6.3s6.7 2.3 7.8 6.3z" fill={color} />
        </Svg>
      )
    case 'star':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"
            {...common}
          />
        </Svg>
      )
    case 'star-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"
            fill={color}
            stroke={color}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
        </Svg>
      )
    case 'chevron-left':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="15 5 8 12 15 19" {...common} />
        </Svg>
      )
    case 'chevron-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="9 5 16 12 9 19" {...common} />
        </Svg>
      )
    case 'chevron-down':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="5 9 12 16 19 9" {...common} />
        </Svg>
      )
    case 'search':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="11" cy="11" r="6.5" {...common} />
          <Line x1="16" y1="16" x2="21" y2="21" {...common} />
        </Svg>
      )
    case 'check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="5 12.5 10 17.5 19 7" {...common} />
        </Svg>
      )
    case 'book':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M4 4.5A2 2 0 0 1 6 3h13v15H6.5A2.5 2.5 0 0 0 4 20.5z" {...common} />
          <Line x1="19" y1="18" x2="19" y2="21" {...common} />
        </Svg>
      )
    case 'flame':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 3c3 3.4 5.5 6.1 5.5 9.6A5.5 5.5 0 0 1 12 18a5.5 5.5 0 0 1-5.5-5.4c0-1.7.7-3.2 1.8-4.6.4 1 .9 1.7 1.6 2.2.3-2.6.9-4.9 2.1-7.2z"
            {...common}
          />
          <Path d="M9.5 20.5h5" {...common} />
        </Svg>
      )
    case 'sun':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="4" {...common} />
          <Line x1="12" y1="2.5" x2="12" y2="5" {...common} />
          <Line x1="12" y1="19" x2="12" y2="21.5" {...common} />
          <Line x1="2.5" y1="12" x2="5" y2="12" {...common} />
          <Line x1="19" y1="12" x2="21.5" y2="12" {...common} />
          <Line x1="5.2" y1="5.2" x2="7" y2="7" {...common} />
          <Line x1="17" y1="17" x2="18.8" y2="18.8" {...common} />
          <Line x1="18.8" y1="5.2" x2="17" y2="7" {...common} />
          <Line x1="7" y1="17" x2="5.2" y2="18.8" {...common} />
        </Svg>
      )
    case 'moon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" {...common} />
        </Svg>
      )
    case 'settings':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="3" {...common} />
          <Path
            d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.5-2.6l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.2a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.6 1.5l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4 1.7 1.7 0 0 0-1.6 1z"
            {...common}
          />
        </Svg>
      )
    case 'note':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M5 4.5A1.5 1.5 0 0 1 6.5 3h9L20 7.5v12a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 5 19.5z" {...common} />
          <Polyline points="14.5 3 14.5 8 20 8" {...common} />
          <Line x1="8.5" y1="12.5" x2="15.5" y2="12.5" {...common} />
          <Line x1="8.5" y1="16.5" x2="13.5" y2="16.5" {...common} />
        </Svg>
      )
    case 'shuffle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 7h3.5c5 0 6 10 11 10H21" {...common} />
          <Path d="M3 17h3.5c2.2 0 3.6-1.9 4.9-4" {...common} />
          <Path d="M14 10.5c.9-1.9 2.1-3.5 3.5-3.5H21" {...common} />
          <Polyline points="18.5 4 21 7 18.5 10" {...common} />
          <Polyline points="18.5 14 21 17 18.5 20" {...common} />
        </Svg>
      )
    case 'filter':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M4 5h16l-6 7.5V20l-4-2v-5.5z" {...common} />
        </Svg>
      )
    case 'close':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="6" y1="6" x2="18" y2="18" {...common} />
          <Line x1="18" y1="6" x2="6" y2="18" {...common} />
        </Svg>
      )
    case 'trash':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="4 7 20 7" {...common} />
          <Path d="M9.5 7V4.5h5V7" {...common} />
          <Path d="M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4L17.5 7" {...common} />
        </Svg>
      )
    default:
      return null
  }
}
