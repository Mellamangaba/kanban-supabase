import { Link } from 'react-router-dom'
import { Pencil, Trash2, Users } from 'lucide-react'
import { RoleBadge } from '@/components/ui/RoleBadge'
import type { BoardListItem } from '@/types'

interface BoardTileProps {
  board: BoardListItem
  userId: string | undefined
  onRename: () => void
  onDelete: () => void
}

export function BoardTile({ board, userId, onRename, onDelete }: BoardTileProps) {
  const myRole = board.board_members.find((m) => m.user_id === userId)?.role
  const isOwner = myRole === 'owner'
  const memberCount = board.board_members.length

  return (
    <div className="group relative rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <Link
        to={`/boards/${board.id}`}
        className="block rounded-xl p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <h3 className={`truncate text-base font-semibold ${isOwner ? 'pr-16' : ''}`}>{board.name}</h3>
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4" aria-hidden />
            {memberCount} {memberCount === 1 ? 'miembro' : 'miembros'}
          </span>
          <RoleBadge role={myRole} />
        </div>
      </Link>

      {isOwner && (
        <div className="absolute right-3 top-3 flex gap-1 opacity-100 transition sm:opacity-0 sm:focus-within:opacity-100 sm:group-hover:opacity-100">
          <button
            type="button"
            onClick={onRename}
            aria-label={`Renombrar ${board.name}`}
            title="Renombrar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Eliminar ${board.name}`}
            title="Eliminar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
