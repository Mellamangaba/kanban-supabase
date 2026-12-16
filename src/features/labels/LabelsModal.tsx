import { useState } from 'react'
import type { FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ErrorAlert } from '@/components/ui/Alert'
import { InlineEdit } from '@/components/ui/InlineEdit'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { LABEL_COLORS } from '@/lib/constants'
import { getErrorMessage } from '@/lib/errors'
import type { Label } from '@/types'

interface LabelsModalProps {
  open: boolean
  onClose: () => void
  labels: Label[]
  onCreate: (name: string, color: string) => Promise<void>
  onRename: (id: string, name: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function LabelsModal({ open, onClose, ...rest }: LabelsModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Etiquetas del tablero">
      <LabelsBody onClose={onClose} {...rest} />
    </Modal>
  )
}

function LabelsBody({
  labels,
  onClose,
  onCreate,
  onRename,
  onDelete,
}: Omit<LabelsModalProps, 'open'>) {
  const [name, setName] = useState('')
  const [color, setColor] = useState<string>(LABEL_COLORS[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  const sorted = [...labels].sort((a, b) => a.name.localeCompare(b.name))

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    const value = name.trim()
    if (!value) return
    setBusy(true)
    setError(null)
    try {
      await onCreate(value, color)
      setName('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: string) {
    setError(null)
    try {
      await onDelete(id)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setConfirmingId(null)
    }
  }

  return (
    <div className="space-y-5">
      {error && <ErrorAlert onDismiss={() => setError(null)}>{error}</ErrorAlert>}

      {sorted.length === 0 ? (
        <p className="text-sm text-slate-500">Aún no hay etiquetas. Crea la primera abajo.</p>
      ) : (
        <ul className="space-y-1">
          {sorted.map((label) => (
            <li key={label.id} className="flex items-center gap-2">
              <span
                className="h-4 w-4 shrink-0 rounded-full"
                style={{ backgroundColor: label.color }}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <InlineEdit
                  value={label.name}
                  canEdit
                  maxLength={50}
                  ariaLabel={`Renombrar etiqueta ${label.name}`}
                  onSave={(v) => onRename(label.id, v)}
                  onError={setError}
                  className="text-sm"
                />
              </div>
              {confirmingId === label.id ? (
                <div className="flex items-center gap-1">
                  <Button variant="danger" size="sm" onClick={() => handleDelete(label.id)}>
                    Eliminar
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmingId(null)}>
                    No
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingId(label.id)}
                  aria-label={`Eliminar etiqueta ${label.name}`}
                  title="Eliminar"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleCreate} className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Input
          label="Nueva etiqueta"
          value={name}
          maxLength={50}
          placeholder="Ej. Urgente"
          onChange={(e) => setName(e.target.value)}
        />
        <div role="radiogroup" aria-label="Color" className="flex flex-wrap gap-2">
          {LABEL_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={`Color ${c}`}
              onClick={() => setColor(c)}
              style={{ backgroundColor: c }}
              className={`h-7 w-7 rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                color === c ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900' : ''
              }`}
            />
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button type="submit" loading={busy} disabled={!name.trim()}>
            Crear etiqueta
          </Button>
        </div>
      </form>
    </div>
  )
}
