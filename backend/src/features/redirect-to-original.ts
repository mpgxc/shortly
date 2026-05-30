import type { RedirectToOriginalInput } from '@/api/dtos/redirect-to-original'
import { BusinessError } from '@/common/business-error'
import { Result } from '@/common/helpers'
import type { schema } from '@/infra/database/schemas'
import { logger } from '@/infra/logger'
import { findAndIncrementAccess } from './find-and-increment-access'

const log = logger.child({ feature: 'redirect-to-original' })

type Link = typeof schema.links.$inferSelect

type RedirectToOriginalOutput = Result<Link, BusinessError>

export async function redirectToOriginal({
  shortUrl,
}: RedirectToOriginalInput): Promise<RedirectToOriginalOutput> {
  log.info('redirect.requested', { shortUrl })

  const link = await findAndIncrementAccess(shortUrl)

  if (!link) {
    log.warn('redirect.not_found', { shortUrl })

    return Result.Err(
      BusinessError.create({
        kind: 'LINK_NOT_FOUND',
        message: 'Link not found',
      })
    )
  }

  log.info('redirect.resolved', { shortUrl, originalUrl: link.originalUrl })

  return Result.Ok(link)
}
