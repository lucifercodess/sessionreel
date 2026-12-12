import type { Session } from './types'

const KEY = 'sessionreel:sessions:v1'

/** Sessions are kept in localStorage so the viewer (same origin) can read them. */
export function loadSessions(): Session[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveSession(session: Session) {
  const all = loadSessions().filter((s) => s.id !== session.id)
  all.unshift(session)
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Quota exceeded: drop the oldest sessions until it fits.
    while (all.length > 1) {
      all.pop()
      try {
        localStorage.setItem(KEY, JSON.stringify(all))
        return
      } catch {
        // keep dropping
      }
    }
  }
}

export function deleteSession(id: string) {
  localStorage.setItem(KEY, JSON.stringify(loadSessions().filter((s) => s.id !== id)))
}
