import { Link } from 'react-router-dom'
import { Copy, Trash } from '@phosphor-icons/react'
import { toast } from 'sonner'

import { IconButton } from '@/components/ui/icon-button'
import { buildShortLinkLabel, buildShortLinkUrl } from '@/lib/short-link'
import { getErrorMessage, useLinksStore } from '@/store/use-links-store'
import type { Link as LinkModel } from '@/types/link'

interface LinkRowProps {
  link: LinkModel
}

export function LinkRow({ link }: LinkRowProps) {
  const deleteLink = useLinksStore((state) => state.deleteLink)
  const deletingShortUrl = useLinksStore((state) => state.deletingShortUrl)

  const isDeleting = deletingShortUrl === link.shortUrl

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildShortLinkUrl(link.shortUrl))
      toast.success('Link copiado para a área de transferência.')
    } catch {
      toast.error('Não foi possível copiar o link.')
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Tem certeza que deseja deletar o link brev.ly/${link.shortUrl}?`,
    )
    if (!confirmed) return

    try {
      await deleteLink(link.shortUrl)
      toast.success('Link deletado.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível deletar o link.'))
    }
  }

  return (
    <div className="flex items-center gap-4 py-0.5">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          to={`/${link.shortUrl}`}
          className="truncate text-sm font-semibold text-blue-base hover:underline"
          title={buildShortLinkLabel(link.shortUrl)}
        >
          {buildShortLinkLabel(link.shortUrl)}
        </Link>
        <span
          className="truncate text-xs text-gray-500"
          title={link.originalUrl}
        >
          {link.originalUrl}
        </span>
      </div>

      <span className="shrink-0 text-right text-xs text-gray-500">
        {link.accessCount} {link.accessCount === 1 ? 'acesso' : 'acessos'}
      </span>

      <div className="flex shrink-0 items-center gap-1">
        <IconButton
          type="button"
          onClick={handleCopy}
          aria-label="Copiar link"
          title="Copiar link"
        >
          <Copy className="size-4" weight="regular" />
        </IconButton>
        <IconButton
          type="button"
          onClick={handleDelete}
          isLoading={isDeleting}
          aria-label="Deletar link"
          title="Deletar link"
        >
          <Trash className="size-4" weight="regular" />
        </IconButton>
      </div>
    </div>
  )
}
