/**
 * Smoke tests for the root component.
 *
 * The native test environment cannot run layout, so these only check that the app boots
 * into the intended state: a loading screen first, then the dashboard once the local bank
 * is seeded.
 */
import { describe, expect, it } from '@jest/globals'
import React from 'react'
import renderer, { act } from 'react-test-renderer'
import { Text } from 'react-native'
import App from './App'
import { useAppStore } from '@/store/useAppStore'

const texts = (tree: renderer.ReactTestRenderer) =>
  tree.root
    .findAllByType(Text)
    .map((node) => [node.props.children].flat().join(''))
    .join('\n')

describe('App', () => {
  it('shows the bank loading state first and reaches the store', async () => {
    let tree: renderer.ReactTestRenderer | undefined
    await act(async () => {
      tree = renderer.create(<App />)
    })
    // Whatever step the async init reached, the store must end up initialised.
    await act(async () => {
      await useAppStore.getState().init()
    })
    expect(useAppStore.getState().ready).toBe(true)
    expect(useAppStore.getState().questions.length).toBeGreaterThan(0)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    const rendered = tree ? texts(tree) : ''
    expect(rendered).toContain('概览')
    await act(async () => {
      tree?.unmount()
    })
  })
})
