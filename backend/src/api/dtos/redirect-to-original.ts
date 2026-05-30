import { z } from 'zod'

export const redirectToOriginalParams = z.object({
  shortUrl: z.string().min(1),
})

export type RedirectToOriginalInput = z.infer<typeof redirectToOriginalParams>

export const redirectToOriginalRouteOptions = {
  schema: {
    summary: 'Redirect to the original URL (302) and increment access count',
    tags: ['links'],
    params: redirectToOriginalParams,
    response: {
      302: z.null().describe('Redirect to original URL'),
      404: z.object({ message: z.string() }),
      500: z.object({ message: z.string() }),
    },
  },
}
