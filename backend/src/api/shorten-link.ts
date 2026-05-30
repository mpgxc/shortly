import { shortenLinkRouteOptions } from '@/api/dtos/shorten-link'
import { shortenLink } from '@/features/shorten-link'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'

export const shortenLinkRoute: FastifyPluginAsyncZod = async server => {
  server.post('/links', shortenLinkRouteOptions, async (request, reply) => {
    const result = await shortenLink(request.body)

    if (!result.isOk) throw result.error

    const { link, created } = result.value
    return reply.status(created ? 201 : 200).send(link)
  })
}
