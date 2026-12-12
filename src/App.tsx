import { useState } from 'react'
import { deleteSession, loadSessions } from './recorder/store'
import { duration, formatTime } from './replay/timeline'
import { Player } from './replay/Player'

export default function App() {
  const [sessions, setSessions] = useState(loadSessions)
  const [selected, setSelected] = useState<string | null>(sessions[0]?.id ?? null)
  const session = sessions.find((s) => s.id === selected) ?? null

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">Sessionreel</div>
        <a className="record-link" href="/demo/" target="_blank" rel="noreferrer">
          Record a session in the demo shop ↗
        </a>
        <button className="ghost" onClick={() => setSessions(loadSessions())}>
          Refresh list
        </button>
        {sessions.length === 0 && <p className="muted">No sessions yet. Open the demo shop, click around, then press "Stop and save".</p>}
        <ul className="sessions">
          {sessions.map((s) => (
            <li key={s.id} className={s.id === selected ? 'on' : ''} onClick={() => setSelected(s.id)}>
              <div>{new Date(s.startedAt).toLocaleString()}</div>
              <div className="muted">
                {formatTime(duration(s))} · {s.events.length} events
              </div>
              <button
                className="icon"
                title="Delete"
                onClick={(e) => {
                  e.stopPropagation()
                  deleteSession(s.id)
                  const next = loadSessions()
                  setSessions(next)
                  if (selected === s.id) setSelected(next[0]?.id ?? null)
                }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <main className="stage">{session ? <Player key={session.id} session={session} /> : <p className="muted">Pick a session.</p>}</main>
    </div>
  )
}
