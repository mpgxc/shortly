import { z } from 'zod'

export const getLinkDetailsParams = z.object({
  shortUrl: z.string().min(1),
})

export type GetLinkDetailsInput = z.infer<typeof getLinkDetailsParams>

export const getLinkDetailsRouteOptions = {
  schema: {
    summary: 'Get link details and increment access count',
    tags: ['links'],
    params: getLinkDetailsParams,
    response: {
      200: z.object({
        id: z.string(),
        originalUrl: z.string(),
        shortUrl: z.string(),
        accessCount: z.number(),
        createdAt: z.date(),
      }),
      404: z.object({ message: z.string() }),
      500: z.object({ message: z.string() }),
    },
  },
}
