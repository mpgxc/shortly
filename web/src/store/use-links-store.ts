import { create } from 'zustand'
import { AxiosError } from 'axios'

import { api } from '@/lib/axios'
import type { Link, ListLinksResponse } from '@/types/link'

interface LinksState {
  links: Link[]
  total: number
  isLoading: boolean
  isCreating: boolean
  isExporting: boolean
  deletingShortUrl: string | null

  fetchLinks: () => Promise<void>
  createLink: (originalUrl: string) => Promise<Link>
  deleteLink: (shortUrl: string) => Promise<void>
  exportCsv: () => Promise<string>
}

function sortByCreatedAtDesc(links: Link[]): Link[] {
  return [...links].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export const useLinksStore = create<LinksState>((set) => ({
  links: [],
  total: 0,
  isLoading: false,
  isCreating: false,
  isExporting: false,
  deletingShortUrl: null,

  async fetchLinks() {
    set({ isLoading: true })
    try {
      const { data } = await api.get<ListLinksResponse>('/links', {
        params: {
          page: 1,
          pageSize: 100,
          sortBy: 'createdAt',
          sortDirection: 'desc',
        },
      })
      set({ links: data.links, total: data.total })
    } finally {
      set({ isLoading: false })
    }
  },

  async createLink(originalUrl: string) {
    set({ isCreating: true })
    try {
      const { data } = await api.post<Link>('/links', { originalUrl })

      set((state) => {
        const withoutDuplicate = state.links.filter((link) => link.id !== data.id)
        const links = sortByCreatedAtDesc([data, ...withoutDuplicate])
        const alreadyExisted = withoutDuplicate.length !== state.links.length

        return { links, total: alreadyExisted ? state.total : state.total + 1 }
      })

      return data
    } finally {
      set({ isCreating: false })
    }
  },

  async deleteLink(shortUrl: string) {
    set({ deletingShortUrl: shortUrl })
    try {
      await api.delete(`/links/${shortUrl}`)
      set((state) => ({
        links: state.links.filter((link) => link.shortUrl !== shortUrl),
        total: Math.max(0, state.total - 1),
      }))
    } finally {
      set({ deletingShortUrl: null })
    }
  },

  async exportCsv() {
    set({ isExporting: true })
    try {
      // Envia um corpo JSON vazio ({}) de propósito: com `null`, o axios usa o
      // Content-Type padrão `application/x-www-form-urlencoded`, que o Fastify
      // não sabe parsear e responde 415 (Unsupported Media Type).
      const { data } = await api.post<{ reportUrl: string }>(
        '/links/exports',
        {},
        { params: { sortBy: 'createdAt', sortDirection: 'desc' } },
      )
      return data.reportUrl
    } finally {
      set({ isExporting: false })
    }
  },
}))

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.message ?? fallback
  }
  return fallback
}
