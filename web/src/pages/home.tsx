import { useEffect } from 'react'
import { toast } from 'sonner'

import { Logo } from '@/components/logo'
import { NewLinkForm } from '@/components/new-link-form'
import { MyLinks } from '@/components/my-links'
import { getErrorMessage, useLinksStore } from '@/store/use-links-store'

export function HomePage() {
  const fetchLinks = useLinksStore((state) => state.fetchLinks)

  useEffect(() => {
    fetchLinks().catch((error) => {
      toast.error(getErrorMessage(error, 'Não foi possível carregar os links.'))
    })
  }, [fetchLinks])

  return (
    <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-6 px-3 py-8 md:py-20">
      <Logo />

      <main className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <NewLinkForm />
        <MyLinks />
      </main>
    </div>
  )
}
