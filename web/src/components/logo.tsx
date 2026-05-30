import { Link } from 'react-router-dom'

import logoIcon from '@/assets/logo-icon.svg'
import { cn } from '@/lib/cn'

interface LogoProps {
  /** "sm" for the page header, "lg" for centered feedback screens. */
  size?: 'sm' | 'lg'
  /** When true, only render the icon mark (no wordmark). */
  iconOnly?: boolean
  asLink?: boolean
}

export function Logo({ size = 'sm', iconOnly = false, asLink = true }: LogoProps) {
  const content = (
    <span className="flex items-center gap-1.5">
      <img
        src={logoIcon}
        alt="brev.ly"
        className={cn(size === 'lg' ? 'h-12 w-12' : 'h-6 w-6')}
      />
      {!iconOnly && (
        <span
          className={cn(
            'font-display font-bold text-blue-base',
            size === 'lg' ? 'text-2xl' : 'text-lg',
          )}
        >
          brev.ly
        </span>
      )}
    </span>
  )

  if (!asLink) return content

  return (
    <Link to="/" className="inline-flex w-fit">
      {content}
    </Link>
  )
}
