import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'

import { Logo } from '@/components/logo'
import { api } from '@/lib/axios'
import type { Link } from '@/types/link'
import { NotFoundPage } from './not-found'

type Status = 'loading' | 'redirecting' | 'not-found'

export function RedirectPage() {
  const { shortUrl } = useParams<{ shortUrl: string }>()
  const [status, setStatus] = useState<Status>('loading')
  const [originalUrl, setOriginalUrl] = useState<string | null>(null)
  const alreadyFetched = useRef(false)

  useEffect(() => {
    if (!shortUrl || alreadyFetched.current) return
    alreadyFetched.current = true

    api
      .get<Link>(`/links/${shortUrl}`)
      .then(({ data }) => {
        setOriginalUrl(data.originalUrl)
        setStatus('redirecting')
        window.location.replace(data.originalUrl)
      })
      .catch(() => {
        setStatus('not-found')
      })
  }, [shortUrl])

  if (status === 'not-found') {
    return <NotFoundPage />
  }

  return (
    <div className="flex min-h-full items-center justify-center px-3 py-8">
      <div className="flex w-full max-w-xl flex-col items-center gap-6 rounded-lg bg-gray-100 px-5 py-12 text-center md:px-12">
        <Logo size="lg" iconOnly asLink={false} />

        <h1 className="text-2xl font-bold text-gray-600">Redirecionando...</h1>

        <div className="flex flex-col gap-1 text-sm text-gray-500">
          <p>O link será aberto automaticamente em alguns instantes.</p>
          <p>
            Não foi redirecionado?{' '}
            {originalUrl ? (
              <a
                href={originalUrl}
                className="text-blue-base hover:underline"
                rel="noopener noreferrer"
              >
                Acesse aqui
              </a>
            ) : (
              <span className="text-blue-base">Acesse aqui</span>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
