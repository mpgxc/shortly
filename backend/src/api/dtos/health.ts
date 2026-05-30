import { z } from 'zod'

export const healthRouteOptions = {
  schema: {
    summary: 'Health check',
    tags: ['health'],
    response: {
      200: z.object({ status: z.literal('ok') }),
    },
  },
}
