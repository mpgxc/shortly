import type { RemoveLinkInput } from '@/api/dtos/remove-link'
import { BusinessError } from '@/common/business-error'
import { Result } from '@/common/helpers'
import { db } from '@/infra/database'
import { schema } from '@/infra/database/schemas'
import { logger } from '@/infra/logger'
import { eq } from 'drizzle-orm'

const log = logger.child({ feature: 'remove-link' })

type RemoveLinkOutput = Result<void, BusinessError>

export async function removeLink({
  shortUrl,
}: RemoveLinkInput): Promise<RemoveLinkOutput> {
  log.info('remove.requested', { shortUrl })

  const removed = await db
    .delete(schema.links)
    .where(eq(schema.links.shortUrl, shortUrl))
    .returning({ id: schema.links.id })

  if (!removed.length) {
    log.warn('remove.not_found', { shortUrl })

    return Result.Err(
      BusinessError.create({
        kind: 'LINK_NOT_FOUND',
        message: 'Link not found',
      })
    )
  }

  log.info('remove.completed', { shortUrl })

  return Result.Ok()
}
