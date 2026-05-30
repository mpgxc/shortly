import { PinoLogger } from './pino-logger'

export type { LogContext, Logger } from './logger'

export const logger = PinoLogger.create()
