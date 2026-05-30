import { forwardRef, type ComponentProps } from 'react'
import { CircleNotch } from '@phosphor-icons/react'

import { cn } from '@/lib/cn'

interface ButtonProps extends ComponentProps<'button'> {
  isLoading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, children, isLoading, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'flex h-12 w-full items-center justify-center gap-2 rounded-lg px-5',
          'bg-blue-base text-sm font-semibold text-white transition-colors',
          'hover:bg-blue-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-blue-base',
          className,
        )}
        {...props}
      >
        {isLoading && <CircleNotch className="size-4 animate-spin" weight="bold" />}
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
