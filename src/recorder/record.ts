import { isSensitive, maskValue } from './mask'
import { cssPath } from './selector'
import { saveSession } from './store'
import type { Session, SessionEvent } from './types'

export interface Recorder {
  stop(): Session
  session(): Session
}

/** Copies current form values into the markup, since outerHTML only has the initial values. */
function snapshotDocument(doc: Document): string {
  const clone = doc.documentElement.cloneNode(true) as HTMLElement
  const live = doc.querySelectorAll('input, textarea, select')
  const copies = clone.querySelectorAll('input, textarea, select')
  live.forEach((el, i) => {
    const copy = copies[i]
    if (!copy) return
    const field = el as HTMLInputElement
    const value = isSensitive(fieldInfo(field)) ? maskValue(field.value) : field.value
    if (el instanceof HTMLTextAreaElement) copy.textContent = value
    else if (el instanceof HTMLSelectElement) {
      copy.querySelectorAll('option').forEach((opt, j) => {
        if (j === el.selectedIndex) opt.setAttribute('selected', '')
        else opt.removeAttribute('selected')
      })
    } else if (field.type === 'checkbox' || field.type === 'radio') {
      if (field.checked) copy.setAttribute('checked', '')
      else copy.removeAttribute('checked')
    } else copy.setAttribute('value', value)
  })
  // Scripts would run again inside the replay frame, so they are removed.
  clone.querySelectorAll('script').forEach((s) => s.remove())
  return '<!doctype html>\n' + clone.outerHTML
}

function fieldInfo(el: HTMLInputElement | HTMLTextAreaElement) {
  return {
    type: el.getAttribute('type'),
    autocomplete: el.getAttribute('autocomplete'),
    masked: el.hasAttribute('data-sr-mask'),
  }
}

export function startRecording(win: Window = window): Recorder {
  const doc = win.document
  const start = performance.now()
  const now = () => Math.round(performance.now() - start)
  const events: SessionEvent[] = []
  const session: Session = {
    id: `s_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    startedAt: Date.now(),
    url: win.location.href,
    viewport: { width: win.innerWidth, height: win.innerHeight },
    snapshot: snapshotDocument(doc),
    events,
  }

  let lastMove = 0
  const onMove = (e: MouseEvent) => {
    const t = now()
    if (t - lastMove < 50) return // sample the mouse at most 20 times a second
    lastMove = t
    events.push({ t, type: 'move', x: e.clientX, y: e.clientY })
  }
  const onClick = (e: MouseEvent) => {
    const target = e.target instanceof Element ? cssPath(e.target) : ''
    events.push({ t: now(), type: 'click', x: e.clientX, y: e.clientY, target })
  }
  const onScroll = () => events.push({ t: now(), type: 'scroll', x: win.scrollX, y: win.scrollY })
  const onInput = (e: Event) => {
    const el = e.target
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return
    const value = isSensitive(fieldInfo(el)) ? maskValue(el.value) : el.value
    events.push({ t: now(), type: 'input', target: cssPath(el), value })
  }
  const onResize = () => events.push({ t: now(), type: 'resize', width: win.innerWidth, height: win.innerHeight })

  doc.addEventListener('mousemove', onMove, true)
  doc.addEventListener('click', onClick, true)
  doc.addEventListener('input', onInput, true)
  win.addEventListener('scroll', onScroll, { passive: true })
  win.addEventListener('resize', onResize)

  // Save every few seconds so a closed tab still leaves most of the session behind.
  const timer = win.setInterval(() => saveSession(session), 3000)

  return {
    session: () => session,
    stop() {
      doc.removeEventListener('mousemove', onMove, true)
      doc.removeEventListener('click', onClick, true)
      doc.removeEventListener('input', onInput, true)
      win.removeEventListener('scroll', onScroll)
      win.removeEventListener('resize', onResize)
      win.clearInterval(timer)
      saveSession(session)
      return session
    },
  }
}
