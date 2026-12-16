import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { ErrorAlert } from '@/components/ui/Alert'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { getErrorMessage } from '@/lib/errors'
import type { Card, CardPatch, Label, MemberWithProfile } from '@/types'
import { LabelChip } from './LabelChip'

interface CardModalProps {
  card: Card | null
  labels: Label[]
  selectedLabelIds: string[]
  members: MemberWithProfile[]
  canEdit: boolean
  onClose: () => void
  onSave: (cardId: string, patch: CardPatch, labelIds: string[]) => Promise<void>
  onDelete: (cardId: string) => Promise<void>
}

export function CardModal({ card, canEdit, onClose, ...rest }: CardModalProps) {
  return (
    <Modal open={card !== null} onClose={onClose} title={canEdit ? 'Editar tarjeta' : 'Tarjeta'} size="lg">
      {card && <CardForm key={card.id} card={card} canEdit={canEdit} onClose={onClose} {...rest} />}
    </Modal>
  )
}

type FormProps = Omit<CardModalProps, 'card'> & { card: Card }

function CardForm({ card, labels, selectedLabelIds, members, canEdit, onClose, onSave, onDelete }: FormProps) {
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description ?? '')
  const [dueDate, setDueDate] = useState(card.due_date ?? '')
  const [assignedTo, setAssignedTo] = useState(card.assigned_to ?? '')
  const [labelIds, setLabelIds] = useState<string[]>(selectedLabelIds)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busy = saving || deleting

  function toggleLabel(id: string) {
    setLabelIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canEdit) return
    if (!title.trim()) {
      setError('El título es obligatorio.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSave(
        card.id,
        {
          title: title.trim(),
          description: description.trim() || null,
          due_date: dueDate || null,
          assigned_to: assignedTo || null,
        },
        labelIds,
      )
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      await onDelete(card.id)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <ErrorAlert>{error}</ErrorAlert>}

      <Input
        data-autofocus
        label="Título"
        value={title}
        maxLength={200}
        required
        disabled={!canEdit}
        onChange={(e) => setTitle(e.target.value)}
      />

      <Textarea
        label="Descripción"
        value={description}
        disabled={!canEdit}
        placeholder={canEdit ? 'Añade más detalles…' : 'Sin descripción'}
        onChange={(e) => setDescription(e.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Fecha límite"
          type="date"
          value={dueDate}
          disabled={!canEdit}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <Select
          label="Asignada a"
          value={assignedTo}
          disabled={!canEdit}
          onChange={(e) => setAssignedTo(e.target.value)}
        >
          <option value="">Sin asignar</option>
          {members.map((m) => (
            <option key={m.user_id} value={m.user_id}>
              {m.profile?.full_name ?? m.profile?.email ?? 'Usuario'}
            </option>
          ))}
        </Select>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700 dark:text-slate-300">Etiquetas</legend>
        {labels.length === 0 ? (
          <p className="text-sm text-slate-500">
            {canEdit ? 'Aún no hay etiquetas. Créalas con el botón "Etiquetas" del tablero.' : 'Sin etiquetas.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {labels.map((label) => {
              const selected = labelIds.includes(label.id)
              return (
                <button
                  key={label.id}
                  type="button"
                  disabled={!canEdit}
                  aria-pressed={selected}
                  onClick={() => toggleLabel(label.id)}
                  className={`rounded-full p-0.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-default ${
                    selected ? 'opacity-100 ring-2 ring-indigo-500' : 'opacity-50 hover:opacity-80'
                  }`}
                >
                  <LabelChip name={label.name} color={label.color} />
                </button>
              )
            })}
          </div>
        )}
      </fieldset>

      {canEdit ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600 dark:text-slate-400">¿Eliminar esta tarjeta?</span>
              <Button variant="danger" size="sm" onClick={handleDelete} loading={deleting}>
                Sí, eliminar
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                No
              </Button>
            </div>
          ) : (
            <Button variant="ghost" onClick={() => setConfirmDelete(true)} disabled={busy}>
              <span className="text-red-600 dark:text-red-400">Eliminar</span>
            </Button>
          )}

          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving} disabled={deleting}>
              Guardar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      )}
    </form>
  )
}
