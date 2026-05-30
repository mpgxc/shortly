import { getLinkDetailsRouteOptions } from '@/api/dtos/get-link-details'
import { getLinkDetails } from '@/features/get-link-details'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'

export const getLinkDetailsRoute: FastifyPluginAsyncZod = async server => {
  server.get(
    '/links/:shortUrl',
    getLinkDetailsRouteOptions,
    async (request, reply) => {
      const result = await getLinkDetails(request.params)

      if (!result.isOk) throw result.error

      return reply.status(200).send(result.value)
    }
  )
}
