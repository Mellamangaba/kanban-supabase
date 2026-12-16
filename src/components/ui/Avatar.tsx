import { cn } from '@/lib/utils'

interface AvatarProps {
  name?: string | null
  url?: string | null
  className?: string
}

export function Avatar({ name, url, className }: AvatarProps) {
  const initial = (name?.trim()[0] ?? '?').toUpperCase()

  if (url) {
    return (
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        className={cn('h-8 w-8 rounded-full object-cover', className)}
      />
    )
  }

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
        className,
      )}
    >
      {initial}
    </span>
  )
}
