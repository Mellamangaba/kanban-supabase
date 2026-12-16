import { supabase } from '@/lib/supabase'
import { ensureAffected } from '@/lib/errors'
import type { Column } from '@/types'

export async function createColumn(boardId: string, title: string, position: number): Promise<Column> {
  const { data, error } = await supabase
    .from('columns')
    .insert({ board_id: boardId, title: title.trim(), position })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function renameColumn(id: string, title: string): Promise<Column> {
  const { data, error } = await supabase
    .from('columns')
    .update({ title: title.trim() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteColumn(id: string): Promise<void> {
  const { data, error } = await supabase.from('columns').delete().eq('id', id).select('id')
  if (error) throw error
  ensureAffected(data)
}
