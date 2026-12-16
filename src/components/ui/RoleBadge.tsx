import { cn } from '@/lib/utils'
import type { BoardRole } from '@/types'

const styles: Record<BoardRole, string> = {
  owner: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  editor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  viewer: 'bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300',
}

const labels: Record<BoardRole, string> = {
  owner: 'Owner',
  editor: 'Editor',
  viewer: 'Viewer',
}

export function RoleBadge({ role }: { role: BoardRole | null | undefined }) {
  if (!role) return null
  return (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', styles[role])}>
      {labels[role]}
    </span>
  )
}
