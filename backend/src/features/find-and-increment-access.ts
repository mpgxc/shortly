import { db } from '@/infra/database'
import { schema } from '@/infra/database/schemas'
import { eq, sql } from 'drizzle-orm'

export async function findAndIncrementAccess(shortUrl: string) {
  const [link] = await db
    .update(schema.links)
    .set({ accessCount: sql`${schema.links.accessCount} + 1` })
    .where(eq(schema.links.shortUrl, shortUrl))
    .returning()

  return link ?? null
}
