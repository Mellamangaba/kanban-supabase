import { Trash2 } from 'lucide-react'
import { AddItemForm } from '@/components/ui/AddItemForm'
import { InlineEdit } from '@/components/ui/InlineEdit'
import { CardItem } from '@/features/cards/CardItem'
import type { Card, Column, Label, MemberWithProfile } from '@/types'

interface BoardColumnProps {
  column: Column
  cards: Card[]
  labelsById: Map<string, Label>
  labelIdsByCard: Map<string, string[]>
  membersById: Map<string, MemberWithProfile>
  canEdit: boolean
  onRename: (title: string) => Promise<void>
  onRequestDelete: () => void
  onAddCard: (title: string) => Promise<void>
  onOpenCard: (cardId: string) => void
  onError: (message: string) => void
}

export function BoardColumn({
  column,
  cards,
  labelsById,
  labelIdsByCard,
  membersById,
  canEdit,
  onRename,
  onRequestDelete,
  onAddCard,
  onOpenCard,
  onError,
}: BoardColumnProps) {
  return (
    <section
      aria-label={`Columna ${column.title}`}
      className="flex max-h-[calc(100dvh-13rem)] w-72 shrink-0 flex-col rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60"
    >
      <header className="flex items-center gap-1 px-2 pt-2">
        <div className="min-w-0 flex-1">
          <InlineEdit
            value={column.title}
            canEdit={canEdit}
            ariaLabel={`Renombrar columna ${column.title}`}
            onSave={onRename}
            onError={onError}
            className="text-sm font-semibold"
          />
        </div>
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {cards.length}
        </span>
        {canEdit && (
          <button
            type="button"
            onClick={onRequestDelete}
            aria-label={`Eliminar columna ${column.title}`}
            title="Eliminar columna"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto p-2">
        {cards.map((card) => (
          <CardItem
            key={card.id}
            card={card}
            labels={(labelIdsByCard.get(card.id) ?? [])
              .map((id) => labelsById.get(id))
              .filter((l): l is Label => l !== undefined)}
            assignee={card.assigned_to ? (membersById.get(card.assigned_to) ?? null) : null}
            onOpen={() => onOpenCard(card.id)}
          />
        ))}
        {cards.length === 0 && !canEdit && (
          <p className="px-2 py-4 text-center text-xs text-slate-400">Sin tarjetas</p>
        )}
      </div>

      {canEdit && (
        <div className="p-2 pt-0">
          <AddItemForm
            triggerLabel="Añadir tarjeta"
            placeholder="Título de la tarjeta"
            submitLabel="Añadir"
            onAdd={onAddCard}
          />
        </div>
      )}
    </section>
  )
}
