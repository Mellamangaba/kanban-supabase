import type { Board, BoardData, Card, CardLabel, Column, Label } from '@/types'

export type BoardState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'notfound' }
  | { status: 'ready'; data: BoardData }

export type BoardAction =
  | { type: 'loaded'; data: BoardData }
  | { type: 'notfound' }
  | { type: 'error'; message: string }
  | { type: 'board/updated'; board: Board }
  | { type: 'column/upsert'; row: Column }
  | { type: 'column/remove'; id: string }
  | { type: 'card/upsert'; row: Card }
  | { type: 'card/remove'; id: string }
  | { type: 'label/upsert'; row: Label }
  | { type: 'label/remove'; id: string }
  | { type: 'cardLabel/add'; row: CardLabel }
  | { type: 'cardLabel/remove'; cardId: string; labelId: string }

function upsertById<T extends { id: string }>(list: T[], row: T): T[] {
  const index = list.findIndex((item) => item.id === row.id)
  if (index === -1) return [...list, row]
  const copy = list.slice()
  copy[index] = row
  return copy
}

/**
 * Una sola fuente de verdad para el tablero. Las acciones "upsert/remove" son
 * idempotentes, así que en la etapa 7 los eventos de Realtime usarán las mismas.
 */
export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'loaded':
      return { status: 'ready', data: action.data }
    case 'notfound':
      return { status: 'notfound' }
    case 'error':
      return { status: 'error', message: action.message }
  }

  if (state.status !== 'ready') return state
  const d = state.data
  const next = (patch: Partial<BoardData>): BoardState => ({
    status: 'ready',
    data: { ...d, ...patch },
  })

  switch (action.type) {
    case 'board/updated':
      return next({ board: action.board })

    case 'column/upsert':
      return next({ columns: upsertById(d.columns, action.row) })

    case 'column/remove': {
      const removedCardIds = new Set(
        d.cards.filter((c) => c.column_id === action.id).map((c) => c.id),
      )
      return next({
        columns: d.columns.filter((c) => c.id !== action.id),
        cards: d.cards.filter((c) => c.column_id !== action.id),
        cardLabels: d.cardLabels.filter((cl) => !removedCardIds.has(cl.card_id)),
      })
    }

    case 'card/upsert':
      return next({ cards: upsertById(d.cards, action.row) })

    case 'card/remove':
      return next({
        cards: d.cards.filter((c) => c.id !== action.id),
        cardLabels: d.cardLabels.filter((cl) => cl.card_id !== action.id),
      })

    case 'label/upsert':
      return next({ labels: upsertById(d.labels, action.row) })

    case 'label/remove':
      return next({
        labels: d.labels.filter((l) => l.id !== action.id),
        cardLabels: d.cardLabels.filter((cl) => cl.label_id !== action.id),
      })

    case 'cardLabel/add': {
      const exists = d.cardLabels.some(
        (cl) => cl.card_id === action.row.card_id && cl.label_id === action.row.label_id,
      )
      return exists ? state : next({ cardLabels: [...d.cardLabels, action.row] })
    }

    case 'cardLabel/remove':
      return next({
        cardLabels: d.cardLabels.filter(
          (cl) => !(cl.card_id === action.cardId && cl.label_id === action.labelId),
        ),
      })

    default:
      return state
  }
}
