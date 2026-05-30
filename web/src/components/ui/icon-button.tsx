import { forwardRef, type ComponentProps } from 'react'
import { CircleNotch } from '@phosphor-icons/react'

import { cn } from '@/lib/cn'

interface IconButtonProps extends ComponentProps<'button'> {
  isLoading?: boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, children, isLoading, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'flex size-8 items-center justify-center rounded border border-transparent',
          'bg-gray-200 text-gray-600 transition-colors',
          'hover:border-blue-base disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <CircleNotch className="size-4 animate-spin" weight="bold" />
        ) : (
          children
        )}
      </button>
    )
  },
)

IconButton.displayName = 'IconButton'
