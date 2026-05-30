import { exportLinksRouteOptions } from '@/api/dtos/export-links'
import { exportLinks } from '@/features/export-links'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'

export const exportLinksRoute: FastifyPluginAsyncZod = async server => {
  server.post(
    '/links/exports',
    exportLinksRouteOptions,
    async (request, reply) => {
      const idempotencyKey = request.headers['idempotency-key']

      const result = await exportLinks({
        ...request.query,
        idempotencyKey,
      })

      if (!result.isOk) throw result.error

      const status = result.value.cached ? 200 : 201
      return reply.status(status).send({ reportUrl: result.value.reportUrl })
    }
  )
}
