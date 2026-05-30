import { z } from 'zod'

const linkSchema = z.object({
  id: z.string(),
  originalUrl: z.string(),
  shortUrl: z.string(),
  accessCount: z.number(),
  createdAt: z.date(),
})

export const listShortenedLinksQuery = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(['createdAt', 'accessCount']).default('createdAt'),
  sortDirection: z.enum(['asc', 'desc']).default('desc'),
})

export type ListShortenedLinksInput = z.infer<typeof listShortenedLinksQuery>

export const listShortenedLinksRouteOptions = {
  schema: {
    summary: 'List shortened links',
    tags: ['links'],
    querystring: listShortenedLinksQuery,
    response: {
      200: z.object({
        links: z.array(linkSchema),
        total: z.number(),
      }),
    },
  },
}
