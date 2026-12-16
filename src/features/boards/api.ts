import { supabase } from '@/lib/supabase'
import { ensureAffected } from '@/lib/errors'
import { POSITION_STEP } from '@/lib/position'
import type { Board, BoardData, BoardListItem, MemberWithProfile } from '@/types'

const DEFAULT_COLUMNS = ['Por hacer', 'En progreso', 'Hecho']

export async function fetchBoards(): Promise<BoardListItem[]> {
  const { data, error } = await supabase
    .from('boards')
    .select('*, board_members(user_id, role)')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as unknown as BoardListItem[]
}

/** Crea el tablero (el trigger te hace owner) y sus 3 columnas iniciales. */
export async function createBoard(name: string): Promise<Board> {
  const { data, error } = await supabase
    .from('boards')
    .insert({ name: name.trim() })
    .select()
    .single()
  if (error) throw error

  // Mejor esfuerzo: si falla, el tablero existe y se pueden crear columnas a mano
  await supabase.from('columns').insert(
    DEFAULT_COLUMNS.map((title, i) => ({
      board_id: data.id,
      title,
      position: (i + 1) * POSITION_STEP,
    })),
  )

  return data
}

export async function renameBoard(id: string, name: string): Promise<Board> {
  const { data, error } = await supabase
    .from('boards')
    .update({ name: name.trim() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteBoard(id: string): Promise<void> {
  const { data, error } = await supabase.from('boards').delete().eq('id', id).select('id')
  if (error) throw error
  ensureAffected(data)
}

/** Carga todo el tablero en paralelo. Devuelve null si no existe o no eres miembro. */
export async function fetchBoardData(boardId: string): Promise<BoardData | null> {
  const [board, columns, cards, labels, cardLabels, members] = await Promise.all([
    supabase.from('boards').select('*').eq('id', boardId).maybeSingle(),
    supabase.from('columns').select('*').eq('board_id', boardId).order('position'),
    supabase.from('cards').select('*').eq('board_id', boardId).order('position'),
    supabase.from('labels').select('*').eq('board_id', boardId).order('name'),
    supabase.from('card_labels').select('*').eq('board_id', boardId),
    supabase
      .from('board_members')
      .select('*, profile:profiles(id, email, full_name, avatar_url)')
      .eq('board_id', boardId)
      .order('created_at'),
  ])

  // 22P02 = el id de la URL no es un UUID válido
  if (board.error?.code === '22P02') return null

  for (const result of [board, columns, cards, labels, cardLabels, members]) {
    if (result.error) throw result.error
  }
  if (!board.data) return null

  return {
    board: board.data,
    columns: columns.data ?? [],
    cards: cards.data ?? [],
    labels: labels.data ?? [],
    cardLabels: cardLabels.data ?? [],
    members: (members.data ?? []) as unknown as MemberWithProfile[],
  }
}
