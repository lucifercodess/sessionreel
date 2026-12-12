import { startRecording } from '../recorder/record'

// The demo shop's own behaviour. It changes the page, which the base replay does not capture yet.
const cart: string[] = []
const cartEl = document.getElementById('cart')!
document.querySelectorAll<HTMLButtonElement>('.product button').forEach((btn) => {
  btn.addEventListener('click', () => {
    cart.push(btn.dataset.name ?? '')
    cartEl.textContent = cart.join(', ')
  })
})
document.getElementById('checkout')!.addEventListener('submit', (e) => {
  e.preventDefault()
  document.getElementById('status')!.textContent = `Order placed for ${cart.length} item(s).`
})

// Recording starts as soon as the page loads.
const recorder = startRecording()

const badge = document.createElement('div')
badge.setAttribute('data-sr-ignore', '')
badge.style.cssText =
  'position:fixed;right:16px;bottom:16px;background:#b42318;color:#fff;padding:8px 12px;border-radius:20px;font:13px system-ui;z-index:9999;display:flex;gap:10px;align-items:center'
badge.innerHTML = '<span>● Recording</span>'
const stop = document.createElement('button')
stop.textContent = 'Stop and save'
stop.style.cssText = 'margin:0;padding:3px 8px;border:0;border-radius:10px;background:#fff;color:#b42318;cursor:pointer;font:12px system-ui'
stop.addEventListener('click', (e) => {
  e.stopPropagation()
  const s = recorder.stop()
  badge.innerHTML = `<span>Saved ${s.events.length} events. <a style="color:#fff" href="/">Open viewer</a></span>`
})
badge.appendChild(stop)
document.body.appendChild(badge)
