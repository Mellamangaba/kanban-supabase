import { useId } from 'react'
import type { SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { fieldClass } from './fieldStyles'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
}

export function Select({ label, className, id, children, ...rest }: SelectProps) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <select id={fieldId} className={cn(fieldClass, 'h-10', className)} {...rest}>
        {children}
      </select>
    </div>
  )
}
