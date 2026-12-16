import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Avatar } from '@/components/ui/Avatar'
import { useAuth } from '@/features/auth/useAuth'
import type { Profile } from '@/types'

// Página temporal de la etapa 3. En la etapa 4 se convierte en la lista de tableros.
// Lee tu fila de "profiles" para comprobar que el trigger y el RLS funcionan.
export default function BoardsPage() {
  const { user } = useAuth()
  const userId = user?.id
  const [profile, setProfile] = useState<Profile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    let active = true

    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (!active) return
        if (err) setError(err.message)
        else setProfile(data)
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mis tableros</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Aquí aparecerán tus tableros (etapa 4).
        </p>
      </div>

      <section className="max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Verificación de la etapa 3
        </h2>

        {loading && <p className="mt-3 text-sm text-slate-500">Cargando perfil…</p>}

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
            Error al leer tu perfil: {error}
          </p>
        )}

        {!loading && !error && !profile && (
          <p className="mt-3 text-sm text-amber-600 dark:text-amber-400">
            No existe una fila en profiles para tu usuario. Revisa el trigger de la etapa 1.
          </p>
        )}

        {profile && (
          <div className="mt-3 flex items-center gap-3">
            <Avatar name={profile.full_name} url={profile.avatar_url} className="h-10 w-10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{profile.full_name ?? '(sin nombre)'}</p>
              <p className="truncate text-sm text-slate-500">{profile.email}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
