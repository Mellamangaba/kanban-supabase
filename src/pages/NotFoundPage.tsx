import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <p className="text-5xl font-semibold text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="text-xl font-semibold">Página no encontrada</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">La ruta que buscas no existe.</p>
      <Link to="/" className="mt-2 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
        Volver al inicio
      </Link>
    </div>
  )
}
