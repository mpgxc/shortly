import { forwardRef, useId, type ComponentProps } from 'react'
import { Warning } from '@phosphor-icons/react'

import { cn } from '@/lib/cn'

interface InputProps extends ComponentProps<'input'> {
  label: string
  error?: string
  /** Static prefix shown inside the field, e.g. "brev.ly/". */
  prefix?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, prefix, className, id, disabled, ...props }, ref) => {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const hasError = Boolean(error)

    return (
      <div className="flex w-full flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className={cn(
            'text-[10px] font-normal uppercase tracking-wide transition-colors',
            hasError ? 'text-danger' : 'text-gray-500',
          )}
        >
          {label}
        </label>

        <div
          className={cn(
            'flex h-12 items-center rounded-lg border px-4 transition-colors',
            'focus-within:border-blue-base',
            disabled && 'cursor-not-allowed opacity-60',
            hasError ? 'border-danger' : 'border-gray-300',
          )}
        >
          {prefix && (
            <span className="select-none text-sm text-gray-400">{prefix}</span>
          )}
          <input
            id={inputId}
            ref={ref}
            disabled={disabled}
            className={cn(
              'h-full w-full bg-transparent text-sm text-gray-600 outline-none',
              'placeholder:text-gray-400 disabled:cursor-not-allowed',
              className,
            )}
            {...props}
          />
        </div>

        {error && (
          <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <Warning className="size-4 text-danger" weight="regular" />
            {error}
          </span>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'
