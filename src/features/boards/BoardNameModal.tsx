import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { ErrorAlert } from '@/components/ui/Alert'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { getErrorMessage } from '@/lib/errors'

interface BoardNameModalProps {
  open: boolean
  title: string
  submitLabel: string
  initialName?: string
  onClose: () => void
  onSubmit: (name: string) => Promise<void>
}

export function BoardNameModal({ open, title, submitLabel, initialName = '', onClose, onSubmit }: BoardNameModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <BoardNameForm initialName={initialName} submitLabel={submitLabel} onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  )
}

function BoardNameForm({
  initialName,
  submitLabel,
  onClose,
  onSubmit,
}: Pick<BoardNameModalProps, 'submitLabel' | 'onClose' | 'onSubmit'> & { initialName: string }) {
  const [name, setName] = useState(initialName)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const value = name.trim()
    if (!value) return
    setBusy(true)
    setError(null)
    try {
      await onSubmit(value)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <Input
        data-autofocus
        label="Nombre del tablero"
        value={name}
        maxLength={100}
        required
        placeholder="Ej. Lanzamiento v1.0"
        onChange={(e) => setName(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          Cancelar
        </Button>
        <Button type="submit" loading={busy} disabled={!name.trim()}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
