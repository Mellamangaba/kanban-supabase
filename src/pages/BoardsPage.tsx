import { useState } from 'react'
import { LayoutDashboard, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ErrorAlert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { BoardNameModal } from '@/features/boards/BoardNameModal'
import { BoardTile } from '@/features/boards/BoardTile'
import { useBoards } from '@/features/boards/useBoards'
import { useAuth } from '@/features/auth/useAuth'
import type { BoardListItem } from '@/types'

export default function BoardsPage() {
  const { user } = useAuth()
  const { boards, loading, error, create, rename, remove } = useBoards()
  const [createOpen, setCreateOpen] = useState(false)
  const [renaming, setRenaming] = useState<BoardListItem | null>(null)
  const [deleting, setDeleting] = useState<BoardListItem | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Mis tableros</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Tableros tuyos y de otras personas que compartieron contigo.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Nuevo tablero</span>
          <span className="sm:hidden">Nuevo</span>
        </Button>
      </div>

      {error && <ErrorAlert>{error}</ErrorAlert>}

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      )}

      {!loading && !error && boards.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-slate-700">
          <LayoutDashboard className="h-10 w-10 text-slate-400" aria-hidden />
          <h2 className="text-lg font-semibold">Aún no tienes tableros</h2>
          <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400">
            Crea tu primer tablero para empezar a organizar tareas con tu equipo.
          </p>
          <Button onClick={() => setCreateOpen(true)}>Crear tablero</Button>
        </div>
      )}

      {boards.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <BoardTile
              key={board.id}
              board={board}
              userId={user?.id}
              onRename={() => setRenaming(board)}
              onDelete={() => setDeleting(board)}
            />
          ))}
        </div>
      )}

      <BoardNameModal
        open={createOpen}
        title="Nuevo tablero"
        submitLabel="Crear"
        onClose={() => setCreateOpen(false)}
        onSubmit={create}
      />

      <BoardNameModal
        open={renaming !== null}
        title="Renombrar tablero"
        submitLabel="Guardar"
        initialName={renaming?.name}
        onClose={() => setRenaming(null)}
        onSubmit={(name) => (renaming ? rename(renaming.id, name) : Promise.resolve())}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Eliminar tablero"
        description={
          <>
            Se eliminará <strong>{deleting?.name}</strong> con todas sus columnas, tarjetas y etiquetas.
            Esta acción no se puede deshacer.
          </>
        }
        onClose={() => setDeleting(null)}
        onConfirm={() => (deleting ? remove(deleting.id) : Promise.resolve())}
      />
    </div>
  )
}
