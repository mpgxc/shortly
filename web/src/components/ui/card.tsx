import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('rounded-lg bg-gray-100 p-6 md:p-8', className)}
      {...props}
    />
  )
}
