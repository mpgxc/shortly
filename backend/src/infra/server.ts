import { exportLinksRoute } from '@/api/export-links'
import { getLinkDetailsRoute } from '@/api/get-link-details'
import { healthRoute } from '@/api/health'
import { listShortenedLinksRoute } from '@/api/list-shortened-links'
import { redirectToOriginalRoute } from '@/api/redirect-to-original'
import { removeLinkRoute } from '@/api/remove-link'
import { shortenLinkRoute } from '@/api/shorten-link'
import { BusinessError } from '@/common/business-error'
import { env } from '@/common/environment'
import { getStatusForKind } from '@/common/error-status-map'
import { pg } from '@/infra/database'
import { logger } from '@/infra/logger'
import { fastifyCors } from '@fastify/cors'
import { fastifyRateLimit } from '@fastify/rate-limit'
import { fastifySwagger } from '@fastify/swagger'
import { fastifySwaggerUi } from '@fastify/swagger-ui'
import { fastify } from 'fastify'
import {
  hasZodFastifySchemaValidationErrors,
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'

const server = fastify({ loggerInstance: logger.raw })

server.setValidatorCompiler(validatorCompiler)
server.setSerializerCompiler(serializerCompiler)

server.setErrorHandler((error, request, reply) => {
  if (hasZodFastifySchemaValidationErrors(error)) {
    return reply.status(400).send({
      message: 'Validation error',
      issues: error.validation,
    })
  }

  if (error instanceof BusinessError) {
    return reply
      .status(getStatusForKind(error.input.kind))
      .send({ message: error.input.message })
  }

  if (error instanceof Error) {
    const maybeStatus = (error as Error & { statusCode?: unknown }).statusCode
    if (
      typeof maybeStatus === 'number' &&
      maybeStatus >= 400 &&
      maybeStatus < 500
    ) {
      return reply.status(maybeStatus).send({
        statusCode: maybeStatus,
        error: error.name || 'Error',
        message: error.message,
      })
    }
  }

  logger.error('unhandled error', { err: error, route: request.originalUrl })

  return reply.status(500).send({ message: 'Internal server error.' })
})

server.setNotFoundHandler((_request, reply) => {
  return reply.status(404).send({ message: 'Route not found.' })
})

server.register(fastifyCors, { origin: '*' })

server.register(fastifyRateLimit, {
  global: true,
  max: 100,
  timeWindow: '1 minute',
})

server.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'URL Shortener API',
      version: '1.0.0',
      description: 'Create, resolve, list and delete shortened links',
    },
  },
  transform: jsonSchemaTransform,
})

server.register(fastifySwaggerUi, {
  routePrefix: '/docs',
})

server.register(healthRoute)
server.register(shortenLinkRoute)
server.register(listShortenedLinksRoute)
server.register(getLinkDetailsRoute)
server.register(redirectToOriginalRoute)
server.register(removeLinkRoute)
server.register(exportLinksRoute)

const shutdown = async (signal: string) => {
  logger.info('shutdown signal received', { signal })

  try {
    await server.close()
    await pg.end({ timeout: 5 })
    process.exit(0)
  } catch (err) {
    logger.error('error during shutdown', { err })
    process.exit(1)
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

process.on('uncaughtException', err => {
  logger.fatal('uncaught exception', { err })
  process.exit(1)
})

process.on('unhandledRejection', reason => {
  logger.fatal('unhandled rejection', { err: reason })
  process.exit(1)
})

server
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .then(() => {
    logger.info(`server listening on port ${env.PORT}`)
  })
  .catch(err => {
    logger.fatal('failed to start server', { err })
    process.exit(1)
  })
