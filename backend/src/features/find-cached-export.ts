import { db } from '@/infra/database'
import { schema } from '@/infra/database/schemas'
import { and, eq, gt } from 'drizzle-orm'

export type CachedExport = {
  id: string
  fingerprint: string
  fileKey: string
}

type Lookup = {
  fingerprint: string
  idempotencyKey?: string
}

export async function findCachedExport({
  fingerprint,
  idempotencyKey,
}: Lookup): Promise<CachedExport | null> {
  const now = new Date()

  if (idempotencyKey) {
    const [byKey] = await db
      .select({
        id: schema.linkExports.id,
        fingerprint: schema.linkExports.fingerprint,
        fileKey: schema.linkExports.fileKey,
      })
      .from(schema.linkExports)
      .where(
        and(
          eq(schema.linkExports.idempotencyKey, idempotencyKey),
          gt(schema.linkExports.expiresAt, now)
        )
      )
      .limit(1)

    if (byKey) return byKey
  }

  const [byFingerprint] = await db
    .select({
      id: schema.linkExports.id,
      fingerprint: schema.linkExports.fingerprint,
      fileKey: schema.linkExports.fileKey,
    })
    .from(schema.linkExports)
    .where(
      and(
        eq(schema.linkExports.fingerprint, fingerprint),
        gt(schema.linkExports.expiresAt, now)
      )
    )
    .limit(1)

  return byFingerprint ?? null
}
