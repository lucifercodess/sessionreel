/** One recorded session. Times are milliseconds since the session started. */
export interface Session {
  id: string
  startedAt: number // epoch ms
  url: string
  viewport: { width: number; height: number }
  snapshot: string // full HTML of the page when recording started
  events: SessionEvent[]
}

export type SessionEvent =
  | { t: number; type: 'click'; x: number; y: number; target: string }
  | { t: number; type: 'move'; x: number; y: number }
  | { t: number; type: 'scroll'; x: number; y: number }
  | { t: number; type: 'input'; target: string; value: string }
  | { t: number; type: 'resize'; width: number; height: number }

export type EventType = SessionEvent['type']
