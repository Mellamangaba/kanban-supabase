/** Convierte errores de Supabase/Postgres en mensajes claros en español. */
export function getErrorMessage(err: unknown): string {
  if (err && typeof err === 'object') {
    const code = (err as { code?: unknown }).code
    if (code === '23505') return 'Ya existe un elemento con ese nombre.'
    if (code === '42501') return 'No tienes permisos para realizar esta acción.'
    if (code === 'PGRST116') return 'No se encontró el elemento o no tienes permisos para modificarlo.'
    if (code === '23503') return 'La operación no es válida para este tablero.'

    const message = (err as { message?: unknown }).message
    if (typeof message === 'string' && message) return message
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}

/** Los DELETE bloqueados por RLS no dan error: devuelven 0 filas. */
export function ensureAffected(rows: unknown[] | null): void {
  if (!rows || rows.length === 0) {
    throw new Error('No se pudo eliminar: el elemento no existe o no tienes permisos.')
  }
}
