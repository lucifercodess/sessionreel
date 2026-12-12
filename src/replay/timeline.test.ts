import { describe, expect, it } from 'vitest'
import { isSensitive, maskValue } from '../recorder/mask'
import { cssEscape } from '../recorder/selector'
import type { Session } from '../recorder/types'
import { countByType, duration, formatTime, lastEventIndexAt, stateAt } from './timeline'

const session: Session = {
  id: 's1',
  startedAt: 0,
  url: 'http://localhost/demo/',
  viewport: { width: 1200, height: 800 },
  snapshot: '<html></html>',
  events: [
    { t: 0, type: 'move', x: 10, y: 10 },
    { t: 100, type: 'input', target: '#name', value: 'A' },
    { t: 200, type: 'input', target: '#name', value: 'An' },
    { t: 300, type: 'click', x: 50, y: 60, target: '#save' },
    { t: 900, type: 'scroll', x: 0, y: 400 },
    { t: 1500, type: 'resize', width: 800, height: 600 },
  ],
}

describe('timeline', () => {
  it('finds the last event at a time', () => {
    expect(lastEventIndexAt(session.events, -1)).toBe(-1)
    expect(lastEventIndexAt(session.events, 0)).toBe(0)
    expect(lastEventIndexAt(session.events, 250)).toBe(2)
    expect(lastEventIndexAt(session.events, 99999)).toBe(5)
  })

  it('folds events into a frame state', () => {
    const s = stateAt(session, 350)
    expect(s.inputs['#name']).toBe('An')
    expect(s.cursor).toEqual({ x: 50, y: 60 })
    expect(s.recentClicks).toHaveLength(1)
    expect(s.scroll).toEqual({ x: 0, y: 0 })
  })

  it('drops old clicks and applies scroll and resize', () => {
    const s = stateAt(session, 2000)
    expect(s.recentClicks).toHaveLength(0)
    expect(s.scroll).toEqual({ x: 0, y: 400 })
    expect(s.viewport).toEqual({ width: 800, height: 600 })
  })

  it('reports duration, counts and formatted time', () => {
    expect(duration(session)).toBe(1500)
    expect(countByType(session)).toEqual({ move: 1, input: 2, click: 1, scroll: 1, resize: 1 })
    expect(formatTime(65_000)).toBe('1:05')
  })
})

describe('masking', () => {
  it('treats passwords, card fields and marked fields as sensitive', () => {
    expect(isSensitive({ type: 'password' })).toBe(true)
    expect(isSensitive({ type: 'text', autocomplete: 'cc-number' })).toBe(true)
    expect(isSensitive({ type: 'text', masked: true })).toBe(true)
    expect(isSensitive({ type: 'email' })).toBe(false)
    expect(maskValue('secret')).toBe('******')
  })

  it('escapes ids for selectors', () => {
    expect(cssEscape('save')).toBe('save')
    expect(cssEscape('a.b')).toBe('a\\.b')
  })
})
