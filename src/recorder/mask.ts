/** Input types whose values are never stored. */
const SENSITIVE_TYPES = new Set(['password'])

/** Autocomplete hints that mark a field as sensitive. */
const SENSITIVE_AUTOCOMPLETE = /^(cc-|current-password|new-password|one-time-code)/

export interface FieldInfo {
  type?: string | null
  autocomplete?: string | null
  masked?: boolean // data-sr-mask attribute present
}

export function isSensitive(field: FieldInfo): boolean {
  if (field.masked) return true
  if (field.type && SENSITIVE_TYPES.has(field.type.toLowerCase())) return true
  if (field.autocomplete && SENSITIVE_AUTOCOMPLETE.test(field.autocomplete.toLowerCase())) return true
  return false
}

/** Replaces every character with an asterisk so the length is kept but not the content. */
export function maskValue(value: string): string {
  return '*'.repeat(value.length)
}
