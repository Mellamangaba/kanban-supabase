import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ErrorAlertProps {
  children: ReactNode
  onDismiss?: () => void
}

export function ErrorAlert({ children, onDismiss }: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
    >
      <span>{children}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className="shrink-0 rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-500/20"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
