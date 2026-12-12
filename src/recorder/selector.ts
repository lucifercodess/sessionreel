/**
 * Builds a CSS path like `body > div:nth-child(2) > button:nth-child(1)` for an element,
 * so the replayer can find the same element again inside the snapshot.
 * An id short-circuits the path.
 */
export function cssPath(el: Element): string {
  const parts: string[] = []
  let node: Element | null = el
  while (node && node.nodeType === 1 && node.tagName.toLowerCase() !== 'html') {
    const tag = node.tagName.toLowerCase()
    if (node.id) {
      parts.unshift(`#${cssEscape(node.id)}`)
      break
    }
    const parent: Element | null = node.parentElement
    if (!parent) {
      parts.unshift(tag)
      break
    }
    const index = Array.prototype.indexOf.call(parent.children, node) + 1
    parts.unshift(`${tag}:nth-child(${index})`)
    node = parent
  }
  return parts.join(' > ')
}

/** Minimal CSS.escape fallback for ids (keeps tests runnable without a DOM). */
export function cssEscape(value: string): string {
  return value.replace(/([^a-zA-Z0-9_-])/g, '\\$1').replace(/^(\d)/, '\\3$1 ')
}
