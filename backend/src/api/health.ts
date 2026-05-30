import { healthRouteOptions } from '@/api/dtos/health'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'

export const healthRoute: FastifyPluginAsyncZod = async server => {
  server.get('/health', healthRouteOptions, async () => ({
    status: 'ok' as const,
  }))
}
