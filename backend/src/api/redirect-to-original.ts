import { redirectToOriginalRouteOptions } from '@/api/dtos/redirect-to-original'
import { redirectToOriginal } from '@/features/redirect-to-original'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'

export const redirectToOriginalRoute: FastifyPluginAsyncZod = async server => {
  server.get(
    '/r/:shortUrl',
    redirectToOriginalRouteOptions,
    async (request, reply) => {
      const result = await redirectToOriginal(request.params)

      if (!result.isOk) throw result.error

      return reply.redirect(result.value.originalUrl, 302)
    }
  )
}
