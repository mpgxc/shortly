import type { GetLinkDetailsInput } from '@/api/dtos/get-link-details'
import { BusinessError } from '@/common/business-error'
import { Result } from '@/common/helpers'
import type { schema } from '@/infra/database/schemas'
import { logger } from '@/infra/logger'
import { findAndIncrementAccess } from './find-and-increment-access'

const log = logger.child({ feature: 'get-link-details' })

type Link = typeof schema.links.$inferSelect

type GetLinkDetailsOutput = Result<Link, BusinessError>

export async function getLinkDetails({
  shortUrl,
}: GetLinkDetailsInput): Promise<GetLinkDetailsOutput> {
  log.info('get.requested', { shortUrl })

  const link = await findAndIncrementAccess(shortUrl)

  if (!link) {
    log.warn('get.not_found', { shortUrl })

    return Result.Err(
      BusinessError.create({
        kind: 'LINK_NOT_FOUND',
        message: 'Link not found',
      })
    )
  }

  log.info('get.completed', { shortUrl, accessCount: link.accessCount })

  return Result.Ok(link)
}
