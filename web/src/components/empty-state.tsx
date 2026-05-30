import { LinkSimple } from '@phosphor-icons/react'

export function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <LinkSimple className="size-8 text-gray-400" weight="regular" />
      <p className="text-[10px] uppercase tracking-wide text-gray-500">
        Ainda não existem links cadastrados
      </p>
    </div>
  )
}
