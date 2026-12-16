import { supabase } from '@/lib/supabase'
import { ensureAffected } from '@/lib/errors'
import type { Card, CardLabel, CardPatch } from '@/types'

interface NewCard {
  boardId: string
  columnId: string
  title: string
  position: number
}

export async function createCard({ boardId, columnId, title, position }: NewCard): Promise<Card> {
  const { data, error } = await supabase
    .from('cards')
    .insert({ board_id: boardId, column_id: columnId, title: title.trim(), position })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCard(id: string, patch: Partial<CardPatch>): Promise<Card> {
  const { data, error } = await supabase
    .from('cards')
    .update(patch)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCard(id: string): Promise<void> {
  const { data, error } = await supabase.from('cards').delete().eq('id', id).select('id')
  if (error) throw error
  ensureAffected(data)
}

export async function addCardLabels(
  boardId: string,
  cardId: string,
  labelIds: string[],
): Promise<CardLabel[]> {
  const { data, error } = await supabase
    .from('card_labels')
    .insert(labelIds.map((labelId) => ({ board_id: boardId, card_id: cardId, label_id: labelId })))
    .select()
  if (error) throw error
  return data ?? []
}

export async function removeCardLabels(cardId: string, labelIds: string[]): Promise<void> {
  const { error } = await supabase
    .from('card_labels')
    .delete()
    .eq('card_id', cardId)
    .in('label_id', labelIds)
  if (error) throw error
}
