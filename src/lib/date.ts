/** Fecha local de hoy como YYYY-MM-DD (sin desfases de zona horaria). */
export function todayISO(): string {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

/** "2026-12-24" -> "24 dic" */
export function formatDueDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })
    .format(new Date(y, m - 1, d))
    .replace('.', '')
}

export function isOverdue(iso: string): boolean {
  return iso < todayISO()
}
