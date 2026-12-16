import { useParams } from 'react-router-dom'
import { BoardView } from '@/features/boards/BoardView'

export default function BoardPage() {
  const { boardId } = useParams()
  if (!boardId) return null
  // key: al cambiar de tablero se reinicia todo el estado
  return <BoardView key={boardId} boardId={boardId} />
}
