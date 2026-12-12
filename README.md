# Sessionreel

Record what a person does on a web page and play it back later.

## Run it

```
npm install
npm run dev
```

1. Open `http://localhost:5173/demo/`, the demo shop. Recording starts when the page loads.
2. Add products, fill in the checkout form, scroll. Press **Stop and save** in the red badge.
3. Open `http://localhost:5173/` to see the session list and play a session back.

```
npm test        # timeline and masking tests
npm run build   # type check and production build
```

## How it works

- `src/recorder/record.ts` takes one HTML snapshot of the page when recording starts (with current form values and no scripts), then records mouse moves (sampled), clicks, scrolls, typing and window resizes with timestamps.
- `src/recorder/mask.ts` decides which fields are never stored as text: password fields, card fields (`autocomplete="cc-*"`) and anything marked `data-sr-mask`. Their values are kept as asterisks.
- `src/recorder/store.ts` keeps sessions in `localStorage`, so the viewer has to be on the same origin as the recorded page.
- `src/replay/timeline.ts` works out the state at any moment (cursor, scroll, form values, viewport) from the events before it.
- `src/replay/Player.tsx` shows the snapshot in a sandboxed iframe and draws the cursor and click ripples on top, with play, pause, speed and a scrubber.

## Known limits

- Only the first snapshot is shown. Anything the page changes afterwards (the cart text, the "Order placed" message, new elements) is not recorded, so the replay drifts from what really happened.
- Checkboxes, radios and selects are only captured in the snapshot, not when they change.
- No canvas, images loaded later, iframes, network or console errors.
- External stylesheets are not copied, so pages that link CSS files lose their styling in the replay.
- Sessions live in `localStorage`, which fills up after a few long sessions; old ones get dropped.
- One page only: navigating to another page ends the session.
