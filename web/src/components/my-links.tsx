import { CircleNotch, DownloadSimple } from '@phosphor-icons/react'
import { toast } from 'sonner'

import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/empty-state'
import { LinkRow } from '@/components/link-row'
import { cn } from '@/lib/cn'
import { getErrorMessage, useLinksStore } from '@/store/use-links-store'

export function MyLinks() {
  const links = useLinksStore((state) => state.links)
  const isLoading = useLinksStore((state) => state.isLoading)
  const isExporting = useLinksStore((state) => state.isExporting)
  const exportCsv = useLinksStore((state) => state.exportCsv)

  const isEmpty = !isLoading && links.length === 0
  const canExport = links.length > 0 && !isExporting

  async function handleExport() {
    try {
      const reportUrl = await exportCsv()
      const anchor = document.createElement('a')
      anchor.href = reportUrl
      anchor.target = '_blank'
      anchor.rel = 'noopener noreferrer'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      toast.success('Relatório CSV gerado.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível gerar o CSV.'))
    }
  }

  return (
    <Card className="flex flex-col gap-5">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-600">Meus links</h2>

        <button
          type="button"
          onClick={handleExport}
          disabled={!canExport}
          className={cn(
            'flex h-8 items-center gap-1.5 rounded border border-transparent px-2',
            'bg-gray-200 text-xs font-semibold text-gray-500 transition-colors',
            'hover:border-blue-base disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {isExporting ? (
            <CircleNotch className="size-4 animate-spin" weight="bold" />
          ) : (
            <DownloadSimple className="size-4" weight="regular" />
          )}
          Baixar CSV
        </button>
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center py-8 text-gray-400">
          <CircleNotch className="size-6 animate-spin" weight="bold" />
        </div>
      ) : isEmpty ? (
        <>
          <Divider />
          <EmptyState />
        </>
      ) : (
        <div className="flex max-h-[24rem] flex-col gap-4 overflow-y-auto">
          {links.map((link) => (
            <div key={link.id} className="flex flex-col gap-4">
              <Divider />
              <LinkRow link={link} />
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

function Divider() {
  return <div className="h-px w-full shrink-0 bg-gray-200" />
}
