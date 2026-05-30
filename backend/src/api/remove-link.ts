import { removeLinkRouteOptions } from '@/api/dtos/remove-link'
import { removeLink } from '@/features/remove-link'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'

export const removeLinkRoute: FastifyPluginAsyncZod = async server => {
  server.delete(
    '/links/:shortUrl',
    removeLinkRouteOptions,
    async (request, reply) => {
      const result = await removeLink(request.params)

      if (!result.isOk) throw result.error

      return reply.status(204).send(null)
    }
  )
}
