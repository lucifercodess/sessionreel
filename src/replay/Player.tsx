import { useEffect, useMemo, useRef, useState } from 'react'
import type { Session } from '../recorder/types'
import { countByType, duration, formatTime, stateAt } from './timeline'

const SPEEDS = [0.5, 1, 2, 4]

export function Player({ session }: { session: Session }) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [scale, setScale] = useState(1)
  const total = duration(session)
  const state = useMemo(() => stateAt(session, time), [session, time])
  const counts = useMemo(() => countByType(session), [session])

  // Advance the clock while playing.
  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const dt = (now - last) * speed
      last = now
      setTime((t) => {
        const next = Math.min(total, t + dt)
        if (next >= total) setPlaying(false)
        return next
      })
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, total])

  // Fit the recorded viewport into the available space.
  useEffect(() => {
    const fit = () => {
      const box = boxRef.current
      if (!box) return
      setScale(Math.min(1, box.clientWidth / state.viewport.width, (box.clientHeight - 4) / state.viewport.height))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [state.viewport.width, state.viewport.height])

  // Apply scroll and form values to the snapshot.
  useEffect(() => {
    const doc = frameRef.current?.contentDocument
    const win = frameRef.current?.contentWindow
    if (!doc || !win || !doc.body) return
    win.scrollTo(state.scroll.x, state.scroll.y)
    for (const [selector, value] of Object.entries(state.inputs)) {
      try {
        const el = doc.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement | null
        if (el && el.value !== value) el.value = value
      } catch {
        // A selector that no longer matches is skipped.
      }
    }
  }, [state])

  return (
    <div className="player">
      <div className="meta">
        <span>{session.url}</span>
        <span className="muted">
          {Object.entries(counts)
            .map(([k, v]) => `${v} ${k}`)
            .join(' · ')}
        </span>
      </div>
      <div className="viewport-box" ref={boxRef}>
        <div className="viewport" style={{ width: state.viewport.width * scale, height: state.viewport.height * scale }}>
          <div style={{ width: state.viewport.width, height: state.viewport.height, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'relative' }}>
            <iframe ref={frameRef} title="replay" sandbox="allow-same-origin" srcDoc={session.snapshot} width={state.viewport.width} height={state.viewport.height} />
            <div className="overlay">
              {state.recentClicks.map((c, i) => (
                <span key={i} className="ripple" style={{ left: c.x, top: c.y, opacity: 1 - c.age / 600 }} />
              ))}
              {state.cursor && <span className="cursor" style={{ left: state.cursor.x, top: state.cursor.y }} />}
            </div>
          </div>
        </div>
      </div>
      <div className="controls">
        <button onClick={() => (time >= total ? (setTime(0), setPlaying(true)) : setPlaying(!playing))}>{playing ? 'Pause' : 'Play'}</button>
        <input type="range" min={0} max={total} value={time} onChange={(e) => setTime(Number(e.target.value))} />
        <span className="time">
          {formatTime(time)} / {formatTime(total)}
        </span>
        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
