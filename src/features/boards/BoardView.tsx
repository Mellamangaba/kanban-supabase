import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Tag } from 'lucide-react'
import { AddItemForm } from '@/components/ui/AddItemForm'
import { ErrorAlert } from '@/components/ui/Alert'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { InlineEdit } from '@/components/ui/InlineEdit'
import { RoleBadge } from '@/components/ui/RoleBadge'
import { CardModal } from '@/features/cards/CardModal'
import { BoardColumn } from '@/features/columns/BoardColumn'
import { LabelsModal } from '@/features/labels/LabelsModal'
import type { Card, Column } from '@/types'
import { useBoardData } from './useBoardData'

export function BoardView({ boardId }: { boardId: string }) {
  const { state, data, myRole, isOwner, canEdit, actions } = useBoardData(boardId)
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [labelsOpen, setLabelsOpen] = useState(false)
  const [columnToDelete, setColumnToDelete] = useState<Column | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const columns = useMemo(
    () => (data ? [...data.columns].sort((a, b) => a.position - b.position) : []),
    [data],
  )

  const cardsByColumn = useMemo(() => {
    const map = new Map<string, Card[]>()
    if (!data) return map
    for (const card of [...data.cards].sort((a, b) => a.position - b.position)) {
      const list = map.get(card.column_id)
      if (list) list.push(card)
      else map.set(card.column_id, [card])
    }
    return map
  }, [data])

  const labelsById = useMemo(() => new Map((data?.labels ?? []).map((l) => [l.id, l] as const)), [data])
  const membersById = useMemo(() => new Map((data?.members ?? []).map((m) => [m.user_id, m] as const)), [data])
  const labelIdsByCard = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const cl of data?.cardLabels ?? []) {
      const list = map.get(cl.card_id)
      if (list) list.push(cl.label_id)
      else map.set(cl.card_id, [cl.label_id])
    }
    return map
  }, [data])

  if (state.status === 'loading') return <BoardSkeleton />
  if (state.status === 'error') {
    return (
      <div className="space-y-4">
        <BackLink />
        <ErrorAlert>{state.message}</ErrorAlert>
      </div>
    )
  }
  if (state.status === 'notfound' || !data) return <BoardNotFound />

  const selectedCard = data.cards.find((c) => c.id === selectedCardId) ?? null
  const deletingCardCount = columnToDelete ? (cardsByColumn.get(columnToDelete.id)?.length ?? 0) : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <BackLink />
          <div className="mt-1 flex min-w-0 items-center gap-3">
            <div className="min-w-0">
              <InlineEdit
                value={data.board.name}
                canEdit={isOwner}
                ariaLabel="Renombrar tablero"
                onSave={actions.renameBoard}
                onError={setActionError}
                className="text-2xl font-semibold tracking-tight"
              />
            </div>
            <RoleBadge role={myRole} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {data.members.slice(0, 5).map((m) => (
              <Avatar
                key={m.user_id}
                size="sm"
                name={m.profile?.full_name ?? m.profile?.email}
                url={m.profile?.avatar_url}
                title={m.profile?.full_name ?? m.profile?.email ?? 'Usuario'}
                className="ring-2 ring-slate-50 dark:ring-slate-950"
              />
            ))}
            {data.members.length > 5 && (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-medium ring-2 ring-slate-50 dark:bg-slate-700 dark:ring-slate-950">
                +{data.members.length - 5}
              </span>
            )}
          </div>
          {canEdit && (
            <Button variant="secondary" onClick={() => setLabelsOpen(true)}>
              <Tag className="h-4 w-4" aria-hidden />
              Etiquetas
            </Button>
          )}
        </div>
      </div>

      {actionError && <ErrorAlert onDismiss={() => setActionError(null)}>{actionError}</ErrorAlert>}

      {!canEdit && (
        <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
          Tienes acceso de solo lectura a este tablero.
        </p>
      )}

      <div className="-mx-4 flex items-start gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
        {columns.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            cards={cardsByColumn.get(column.id) ?? []}
            labelsById={labelsById}
            labelIdsByCard={labelIdsByCard}
            membersById={membersById}
            canEdit={canEdit}
            onRename={(title) => actions.renameColumn(column.id, title)}
            onRequestDelete={() => setColumnToDelete(column)}
            onAddCard={(title) => actions.addCard(column.id, title)}
            onOpenCard={setSelectedCardId}
            onError={setActionError}
          />
        ))}

        {canEdit && (
          <div className="w-72 shrink-0 rounded-xl border border-dashed border-slate-300 p-2 dark:border-slate-700">
            <AddItemForm
              triggerLabel="Añadir columna"
              placeholder="Título de la columna"
              submitLabel="Añadir"
              maxLength={100}
              onAdd={actions.addColumn}
            />
          </div>
        )}

        {columns.length === 0 && !canEdit && (
          <p className="text-sm text-slate-500">Este tablero aún no tiene columnas.</p>
        )}
      </div>

      <CardModal
        card={selectedCard}
        labels={data.labels}
        selectedLabelIds={selectedCard ? (labelIdsByCard.get(selectedCard.id) ?? []) : []}
        members={data.members}
        canEdit={canEdit}
        onClose={() => setSelectedCardId(null)}
        onSave={actions.saveCard}
        onDelete={actions.deleteCard}
      />

      <LabelsModal
        open={labelsOpen}
        onClose={() => setLabelsOpen(false)}
        labels={data.labels}
        onCreate={actions.addLabel}
        onRename={actions.renameLabel}
        onDelete={actions.deleteLabel}
      />

      <ConfirmDialog
        open={columnToDelete !== null}
        title="Eliminar columna"
        description={
          <>
            Se eliminará <strong>{columnToDelete?.title}</strong>
            {deletingCardCount > 0
              ? ` y sus ${deletingCardCount} ${deletingCardCount === 1 ? 'tarjeta' : 'tarjetas'}`
              : ''}
            . Esta acción no se puede deshacer.
          </>
        }
        onClose={() => setColumnToDelete(null)}
        onConfirm={() => (columnToDelete ? actions.deleteColumn(columnToDelete.id) : Promise.resolve())}
      />
    </div>
  )
}

function BackLink() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden />
      Tableros
    </Link>
  )
}

function BoardNotFound() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-xl font-semibold">Tablero no encontrado</h1>
      <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400">
        Puede que no exista o que no tengas acceso a él.
      </p>
      <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
        Volver a mis tableros
      </Link>
    </div>
  )
}

function BoardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="flex gap-4 overflow-hidden">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 w-72 shrink-0 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
    </div>
  )
}
