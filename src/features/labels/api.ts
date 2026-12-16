import { supabase } from '@/lib/supabase'
import { ensureAffected } from '@/lib/errors'
import type { Label } from '@/types'

export async function createLabel(boardId: string, name: string, color: string): Promise<Label> {
  const { data, error } = await supabase
    .from('labels')
    .insert({ board_id: boardId, name: name.trim(), color })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function renameLabel(id: string, name: string): Promise<Label> {
  const { data, error } = await supabase
    .from('labels')
    .update({ name: name.trim() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteLabel(id: string): Promise<void> {
  const { data, error } = await supabase.from('labels').delete().eq('id', id).select('id')
  if (error) throw error
  ensureAffected(data)
}
