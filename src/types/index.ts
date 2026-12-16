import type { Database } from './database'

type Tables = Database['public']['Tables']

export type Profile = Tables['profiles']['Row']
export type Board = Tables['boards']['Row']
export type BoardMember = Tables['board_members']['Row']
export type Column = Tables['columns']['Row']
export type Card = Tables['cards']['Row']
export type Label = Tables['labels']['Row']
export type CardLabel = Tables['card_labels']['Row']

export type BoardRole = Database['public']['Enums']['board_role']

export type MemberProfile = Pick<Profile, 'id' | 'email' | 'full_name' | 'avatar_url'>
export type MemberWithProfile = BoardMember & { profile: MemberProfile | null }

/** Fila de la lista de tableros: incluye las membresías para conocer mi rol. */
export type BoardListItem = Board & {
  board_members: Pick<BoardMember, 'user_id' | 'role'>[]
}

export interface BoardData {
  board: Board
  columns: Column[]
  cards: Card[]
  labels: Label[]
  cardLabels: CardLabel[]
  members: MemberWithProfile[]
}

/** Campos editables de una tarjeta desde el modal. */
export interface CardPatch {
  title: string
  description: string | null
  due_date: string | null
  assigned_to: string | null
}
