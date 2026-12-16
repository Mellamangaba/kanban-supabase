import { cn } from '@/lib/utils'

type Size = 'sm' | 'md' | 'lg'

interface AvatarProps {
  name?: string | null
  url?: string | null
  size?: Size
  title?: string
  className?: string
}

const sizes: Record<Size, string> = {
  sm: 'h-6 w-6 text-xs',
  md: 'h-8 w-8 text-sm',
  lg: 'h-10 w-10 text-base',
}

export function Avatar({ name, url, size = 'md', title, className }: AvatarProps) {
  const initial = (name?.trim()[0] ?? '?').toUpperCase()

  if (url) {
    return (
      <img
        src={url}
        alt=""
        title={title}
        referrerPolicy="no-referrer"
        className={cn('rounded-full object-cover', sizes[size], className)}
      />
    )
  }

  return (
    <span
      aria-hidden
      title={title}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-indigo-100 font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
        sizes[size],
        className,
      )}
    >
      {initial}
    </span>
  )
}
