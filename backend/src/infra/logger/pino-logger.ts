import { env } from '@/common/environment'
import pino, { type Logger as PinoInstance } from 'pino'
import type { LogContext, Logger } from './logger'

export class PinoLogger implements Logger {
  private constructor(private readonly pino: PinoInstance) {}

  static create(): PinoLogger {
    const isDev = env.NODE_ENV === 'development'

    const instance = pino({
      level: env.LOG_LEVEL,
      serializers: { err: pino.stdSerializers.err },
      ...(isDev && {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss.l',
            ignore: 'pid,hostname',
          },
        },
      }),
    })

    return new PinoLogger(instance)
  }

  get raw(): PinoInstance {
    return this.pino
  }

  trace(message: string, context?: LogContext): void {
    context ? this.pino.trace(context, message) : this.pino.trace(message)
  }

  debug(message: string, context?: LogContext): void {
    context ? this.pino.debug(context, message) : this.pino.debug(message)
  }

  info(message: string, context?: LogContext): void {
    context ? this.pino.info(context, message) : this.pino.info(message)
  }

  warn(message: string, context?: LogContext): void {
    context ? this.pino.warn(context, message) : this.pino.warn(message)
  }

  error(message: string, context?: LogContext): void {
    context ? this.pino.error(context, message) : this.pino.error(message)
  }

  fatal(message: string, context?: LogContext): void {
    context ? this.pino.fatal(context, message) : this.pino.fatal(message)
  }

  child(bindings: LogContext): Logger {
    return new PinoLogger(this.pino.child(bindings))
  }
}
