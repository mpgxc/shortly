import { z } from 'zod'

export const removeLinkParams = z.object({
  shortUrl: z.string().min(1),
})

export type RemoveLinkInput = z.infer<typeof removeLinkParams>

export const removeLinkRouteOptions = {
  schema: {
    summary: 'Remove a shortened link',
    tags: ['links'],
    params: removeLinkParams,
    response: {
      204: z.null().describe('Link removed'),
      404: z.object({ message: z.string() }),
      500: z.object({ message: z.string() }),
    },
  },
}
