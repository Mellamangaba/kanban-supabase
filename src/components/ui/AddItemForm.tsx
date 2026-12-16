import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { getErrorMessage } from '@/lib/errors'
import { Button } from './Button'

interface AddItemFormProps {
  triggerLabel: string
  placeholder: string
  submitLabel: string
  onAdd: (title: string) => Promise<void>
  maxLength?: number
}

/** Botón "+ Añadir ..." que se expande a un mini formulario. */
export function AddItemForm({
  triggerLabel,
  placeholder,
  submitLabel,
  onAdd,
  maxLength = 200,
}: AddItemFormProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function close() {
    setOpen(false)
    setTitle('')
    setError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const value = title.trim()
    if (!value) return
    setBusy(true)
    setError(null)
    try {
      await onAdd(value)
      setTitle('') // se queda abierto para añadir varios seguidos
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-600 transition hover:bg-slate-200/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800"
      >
        <Plus className="h-4 w-4" aria-hidden />
        {triggerLabel}
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <input
        autoFocus
        value={title}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') close()
        }}
        className="block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" loading={busy} disabled={!title.trim()}>
          {submitLabel}
        </Button>
        <Button size="sm" variant="ghost" onClick={close} disabled={busy}>
          Cerrar
        </Button>
      </div>
    </form>
  )
}
