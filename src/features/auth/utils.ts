import type { User } from '@supabase/supabase-js'

/** Nombre y avatar para mostrar, según los metadatos que dejó el proveedor. */
export function getUserDisplay(user: User | null) {
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null)

  return {
    name: str(meta.full_name) ?? str(meta.name) ?? user?.email ?? 'Usuario',
    avatarUrl: str(meta.avatar_url) ?? str(meta.picture),
  }
}
