import { useState } from 'react'
import type { ReactNode } from 'react'
import { getErrorMessage } from '@/lib/errors'
import { Button } from './Button'
import { ErrorAlert } from './Alert'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: ReactNode
  confirmLabel?: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Eliminar',
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <ConfirmBody
        description={description}
        confirmLabel={confirmLabel}
        onConfirm={onConfirm}
        onClose={onClose}
      />
    </Modal>
  )
}

function ConfirmBody({
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: Pick<ConfirmDialogProps, 'description' | 'confirmLabel' | 'onConfirm' | 'onClose'>) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-slate-600 dark:text-slate-400">{description}</div>
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={handleConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  )
}
