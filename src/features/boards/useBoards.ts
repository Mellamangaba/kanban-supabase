import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/lib/errors'
import type { BoardListItem } from '@/types'
import { createBoard, deleteBoard, fetchBoards, renameBoard } from './api'

export function useBoards() {
  const [boards, setBoards] = useState<BoardListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchBoards()
      .then((list) => {
        if (active) setBoards(list)
      })
      .catch((err: unknown) => {
        if (active) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const create = useCallback(async (name: string) => {
    await createBoard(name)
    setBoards(await fetchBoards())
  }, [])

  const rename = useCallback(async (id: string, name: string) => {
    const updated = await renameBoard(id, name)
    setBoards((prev) => prev.map((b) => (b.id === id ? { ...b, ...updated } : b)))
  }, [])

  const remove = useCallback(async (id: string) => {
    await deleteBoard(id)
    setBoards((prev) => prev.filter((b) => b.id !== id))
  }, [])

  return { boards, loading, error, create, rename, remove }
}
