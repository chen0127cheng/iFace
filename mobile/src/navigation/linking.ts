import type { LinkingOptions } from '@react-navigation/native'
import type { RootStackParamList } from './types'

/**
 * Deep links: `iface://question/<id>`, `iface://notes`, `iface://settings`.
 * Tabs are the initial screen, so deep links only need to name the stack screens.
 */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['iface://'],
  config: {
    initialRouteName: 'Tabs',
    screens: {
      Tabs: '',
      Question: 'question/:id',
      Notes: 'notes',
      Starred: 'starred',
      Settings: 'settings',
    },
  },
}
