import type { ExportLinksInput } from '@/api/dtos/export-links'
import { db } from '@/infra/database'
import { schema } from '@/infra/database/schemas'
import { count, max, sum } from 'drizzle-orm'
import { createHash } from 'node:crypto'

type DatasetSnapshot = {
  count: number
  maxCreatedAt: Date | null
  sumAccessCount: number
}

export async function readDatasetSnapshot(): Promise<DatasetSnapshot> {
  const [row] = await db
    .select({
      count: count(),
      maxCreatedAt: max(schema.links.createdAt),
      sumAccessCount: sum(schema.links.accessCount),
    })
    .from(schema.links)

  return {
    count: row?.count ?? 0,
    maxCreatedAt: row?.maxCreatedAt ?? null,
    sumAccessCount: Number(row?.sumAccessCount ?? 0),
  }
}

export function computeFingerprint(
  params: ExportLinksInput,
  snapshot: DatasetSnapshot
): string {
  const payload = [
    params.sortBy,
    params.sortDirection,
    snapshot.count,
    snapshot.maxCreatedAt?.toISOString() ?? '',
    snapshot.sumAccessCount,
  ].join('|')

  return createHash('sha256').update(payload).digest('hex')
}
