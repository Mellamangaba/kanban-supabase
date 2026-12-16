import { useEffect, useReducer } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { createCard, deleteCard, addCardLabels, removeCardLabels, updateCard } from '@/features/cards/api'
import { createColumn, deleteColumn, renameColumn } from '@/features/columns/api'
import { createLabel, deleteLabel, renameLabel } from '@/features/labels/api'
import { getErrorMessage } from '@/lib/errors'
import { positionAtEnd } from '@/lib/position'
import type { BoardData, CardPatch } from '@/types'
import { fetchBoardData, renameBoard } from './api'
import { boardReducer } from './boardReducer'
import type { BoardState } from './boardReducer'

const initialState: BoardState = { status: 'loading' }

/**
 * Carga un tablero y expone sus acciones. Cada acción escribe en Supabase y, si
 * tiene éxito, actualiza el estado local. Si falla, lanza el error para que la UI lo muestre.
 */
export function useBoardData(boardId: string) {
  const { user } = useAuth()
  const [state, dispatch] = useReducer(boardReducer, initialState)

  useEffect(() => {
    let active = true
    fetchBoardData(boardId)
      .then((data) => {
        if (!active) return
        dispatch(data ? { type: 'loaded', data } : { type: 'notfound' })
      })
      .catch((err: unknown) => {
        if (active) dispatch({ type: 'error', message: getErrorMessage(err) })
      })
    return () => {
      active = false
    }
  }, [boardId])

  const data: BoardData | null = state.status === 'ready' ? state.data : null
  const myRole = data?.members.find((m) => m.user_id === user?.id)?.role ?? null
  const isOwner = myRole === 'owner'
  const canEdit = myRole === 'owner' || myRole === 'editor'

  function requireData(): BoardData {
    if (!data) throw new Error('El tablero aún no se ha cargado.')
    return data
  }

  const actions = {
    async renameBoard(name: string) {
      const board = await renameBoard(boardId, name)
      dispatch({ type: 'board/updated', board })
    },

    // ----- Columnas -----
    async addColumn(title: string) {
      const d = requireData()
      const position = positionAtEnd(d.columns.map((c) => c.position))
      const row = await createColumn(boardId, title, position)
      dispatch({ type: 'column/upsert', row })
    },
    async renameColumn(columnId: string, title: string) {
      const row = await renameColumn(columnId, title)
      dispatch({ type: 'column/upsert', row })
    },
    async deleteColumn(columnId: string) {
      await deleteColumn(columnId)
      dispatch({ type: 'column/remove', id: columnId })
    },

    // ----- Tarjetas -----
    async addCard(columnId: string, title: string) {
      const d = requireData()
      const position = positionAtEnd(
        d.cards.filter((c) => c.column_id === columnId).map((c) => c.position),
      )
      const row = await createCard({ boardId, columnId, title, position })
      dispatch({ type: 'card/upsert', row })
    },

    async saveCard(cardId: string, patch: CardPatch, labelIds: string[]) {
      const d = requireData()
      const card = d.cards.find((c) => c.id === cardId)
      if (!card) throw new Error('La tarjeta ya no existe.')

      const changed =
        card.title !== patch.title ||
        card.description !== patch.description ||
        card.due_date !== patch.due_date ||
        card.assigned_to !== patch.assigned_to
      if (changed) {
        const row = await updateCard(cardId, patch)
        dispatch({ type: 'card/upsert', row })
      }

      const current = new Set(
        d.cardLabels.filter((cl) => cl.card_id === cardId).map((cl) => cl.label_id),
      )
      const wanted = new Set(labelIds)
      const toAdd = [...wanted].filter((id) => !current.has(id))
      const toRemove = [...current].filter((id) => !wanted.has(id))

      if (toAdd.length > 0) {
        const rows = await addCardLabels(boardId, cardId, toAdd)
        rows.forEach((row) => dispatch({ type: 'cardLabel/add', row }))
      }
      if (toRemove.length > 0) {
        await removeCardLabels(cardId, toRemove)
        toRemove.forEach((labelId) => dispatch({ type: 'cardLabel/remove', cardId, labelId }))
      }
    },

    async deleteCard(cardId: string) {
      await deleteCard(cardId)
      dispatch({ type: 'card/remove', id: cardId })
    },

    // ----- Etiquetas -----
    async addLabel(name: string, color: string) {
      const row = await createLabel(boardId, name, color)
      dispatch({ type: 'label/upsert', row })
    },
    async renameLabel(labelId: string, name: string) {
      const row = await renameLabel(labelId, name)
      dispatch({ type: 'label/upsert', row })
    },
    async deleteLabel(labelId: string) {
      await deleteLabel(labelId)
      dispatch({ type: 'label/remove', id: labelId })
    },
  }

  return { state, dispatch, data, myRole, isOwner, canEdit, actions }
}
