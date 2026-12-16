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
