import { z } from 'zod'

const linkResponseSchema = z.object({
  id: z.string(),
  originalUrl: z.string(),
  shortUrl: z.string(),
  accessCount: z.number(),
  createdAt: z.date(),
})

export const shortenLinkBody = z.object({
  originalUrl: z
    .string()
    .url()
    .refine(
      value => /^https?:\/\//i.test(value),
      'Only http(s) URLs are allowed'
    ),
})

export type ShortenLinkInput = z.infer<typeof shortenLinkBody>

export const shortenLinkRouteOptions = {
  schema: {
    summary: 'Shorten a URL (idempotent on originalUrl)',
    tags: ['links'],
    body: shortenLinkBody,
    response: {
      200: linkResponseSchema.describe(
        'Returned when the URL was already shortened'
      ),
      201: linkResponseSchema.describe(
        'Returned when a new short URL was created'
      ),
      500: z.object({ message: z.string() }),
    },
  },
}
