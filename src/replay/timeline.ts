import type { Session, SessionEvent } from '../recorder/types'

export function duration(session: Session): number {
  return session.events.length ? session.events[session.events.length - 1].t : 0
}

/** Index of the last event at or before time t (binary search), or -1. */
export function lastEventIndexAt(events: SessionEvent[], t: number): number {
  let lo = 0
  let hi = events.length - 1
  let found = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (events[mid].t <= t) {
      found = mid
      lo = mid + 1
    } else hi = mid - 1
  }
  return found
}

export interface FrameState {
  cursor: { x: number; y: number } | null
  scroll: { x: number; y: number }
  inputs: Record<string, string>
  viewport: { width: number; height: number }
  recentClicks: { x: number; y: number; age: number }[]
}

/** Works out what the page should look like at time t by folding over earlier events. */
export function stateAt(session: Session, t: number, clickFadeMs = 600): FrameState {
  const state: FrameState = {
    cursor: null,
    scroll: { x: 0, y: 0 },
    inputs: {},
    viewport: { ...session.viewport },
    recentClicks: [],
  }
  const last = lastEventIndexAt(session.events, t)
  for (let i = 0; i <= last; i++) {
    const e = session.events[i]
    switch (e.type) {
      case 'move':
        state.cursor = { x: e.x, y: e.y }
        break
      case 'click':
        state.cursor = { x: e.x, y: e.y }
        if (t - e.t <= clickFadeMs) state.recentClicks.push({ x: e.x, y: e.y, age: t - e.t })
        break
      case 'scroll':
        state.scroll = { x: e.x, y: e.y }
        break
      case 'input':
        state.inputs[e.target] = e.value
        break
      case 'resize':
        state.viewport = { width: e.width, height: e.height }
        break
    }
  }
  return state
}

export function countByType(session: Session): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const e of session.events) counts[e.type] = (counts[e.type] ?? 0) + 1
  return counts
}

export function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}
