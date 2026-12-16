import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { signOut } from '@/features/auth/api'
import { useAuth } from '@/features/auth/useAuth'
import { getUserDisplay } from '@/features/auth/utils'

export function AppHeader() {
  const { user } = useAuth()
  const { name, avatarUrl } = getUserDisplay(user)
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut() // ProtectedRoute redirige a /login al perder la sesión
    } catch {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          Kanban
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Avatar name={name} url={avatarUrl} />
            <span className="hidden max-w-40 truncate text-sm font-medium sm:inline">{name}</span>
          </div>
          <ThemeToggle />
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
