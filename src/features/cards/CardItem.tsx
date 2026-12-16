import { AlignLeft, Calendar } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { formatDueDate, isOverdue } from '@/lib/date'
import { cn } from '@/lib/utils'
import type { Card, Label, MemberWithProfile } from '@/types'
import { LabelChip } from './LabelChip'

interface CardItemProps {
  card: Card
  labels: Label[]
  assignee: MemberWithProfile | null
  onOpen: () => void
}

export function CardItem({ card, labels, assignee, onOpen }: CardItemProps) {
  const overdue = card.due_date ? isOverdue(card.due_date) : false
  const hasFooter = Boolean(card.due_date || card.description || assignee)
  const assigneeName = assignee?.profile?.full_name ?? assignee?.profile?.email ?? 'Usuario'

  return (
    <button
      type="button"
      onClick={onOpen}
      className="block w-full rounded-lg border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-indigo-300 hover:shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
    >
      {labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {labels.map((label) => (
            <LabelChip key={label.id} name={label.name} color={label.color} />
          ))}
        </div>
      )}

      <p className="break-words text-sm font-medium">{card.title}</p>

      {hasFooter && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-400">
            {card.due_date && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs',
                  overdue
                    ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
                )}
              >
                <Calendar className="h-3 w-3" aria-hidden />
                {formatDueDate(card.due_date)}
              </span>
            )}
            {card.description && <AlignLeft className="h-3.5 w-3.5" aria-label="Tiene descripción" />}
          </div>

          {assignee && (
            <Avatar
              size="sm"
              name={assigneeName}
              url={assignee.profile?.avatar_url}
              title={`Asignada a ${assigneeName}`}
            />
          )}
        </div>
      )}
    </button>
  )
}
