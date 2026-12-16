import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { fieldClass } from './fieldStyles'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
}

export function Textarea({ label, className, id, ...rest }: TextareaProps) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <textarea id={fieldId} className={cn(fieldClass, 'min-h-24 resize-y py-2', className)} {...rest} />
    </div>
  )
}
