import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { getErrorMessage } from '@/lib/errors'

interface InlineEditProps {
  value: string
  canEdit: boolean
  ariaLabel: string
  onSave: (value: string) => Promise<void>
  onError?: (message: string) => void
  maxLength?: number
  className?: string
}

/** Texto que se convierte en input al hacer clic. Enter/blur guarda, Escape cancela. */
export function InlineEdit({
  value,
  canEdit,
  ariaLabel,
  onSave,
  onError,
  maxLength = 100,
  className,
}: InlineEditProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const skipBlur = useRef(false)

  async function commit() {
    const next = draft.trim()
    setEditing(false)
    if (!next || next === value) return
    try {
      await onSave(next)
    } catch (err) {
      onError?.(getErrorMessage(err))
    }
  }

  if (!canEdit) {
    return <span className={cn('min-w-0 truncate px-2 py-1', className)}>{value}</span>
  }

  if (editing) {
    return (
      <input
        autoFocus
        aria-label={ariaLabel}
        value={draft}
        maxLength={maxLength}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (skipBlur.current) {
            skipBlur.current = false
            return
          }
          void commit()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            skipBlur.current = true
            void commit()
          } else if (e.key === 'Escape') {
            skipBlur.current = true
            setEditing(false)
          }
        }}
        className={cn(
          'w-full min-w-0 rounded-md border border-indigo-500 bg-white px-2 py-1 outline-none ring-2 ring-indigo-500/30 dark:bg-slate-900',
          className,
        )}
      />
    )
  }

  return (
    <button
      type="button"
      title="Haz clic para renombrar"
      onClick={() => {
        skipBlur.current = false
        setDraft(value)
        setEditing(true)
      }}
      className={cn(
        'min-w-0 truncate rounded-md px-2 py-1 text-left hover:bg-slate-200/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800',
        className,
      )}
    >
      {value}
    </button>
  )
}
