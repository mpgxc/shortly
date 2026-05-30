import { z } from 'zod'

const reportSchema = z.object({ reportUrl: z.string().url() })

export const exportLinksQuery = z.object({
  sortBy: z.enum(['createdAt', 'accessCount']).default('createdAt'),
  sortDirection: z.enum(['asc', 'desc']).default('desc'),
})

export const exportLinksHeaders = z.object({
  'idempotency-key': z.string().min(8).max(255).optional(),
})

export type ExportLinksInput = z.infer<typeof exportLinksQuery>

export const exportLinksRouteOptions = {
  config: {
    rateLimit: {
      max: 3,
      timeWindow: '1 minute',
    },
  },
  schema: {
    summary: 'Export all links to a CSV uploaded to the CDN',
    tags: ['links'],
    querystring: exportLinksQuery,
    headers: exportLinksHeaders,
    response: {
      200: reportSchema,
      201: reportSchema,
      429: z.object({
        statusCode: z.number(),
        error: z.string(),
        message: z.string(),
      }),
      500: z.object({ message: z.string() }),
    },
  },
}
