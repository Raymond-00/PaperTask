// Turns whatever was saved into a clean list of { id, text, done } tasks.
export function normalizeTasks(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((t, i) =>
      typeof t === 'string'
        ? { id: Date.now() + i, text: t, done: false }
        : { id: t.id ?? Date.now() + i, text: t.text ?? '', done: !!t.done }
    )
    .filter((t) => t.text !== '');
}
