import type { ExportLinksInput } from '@/api/dtos/export-links'
import { BusinessError } from '@/common/business-error'
import { Result } from '@/common/helpers'
import {
  computeFingerprint,
  readDatasetSnapshot,
} from '@/features/compute-export-fingerprint'
import { findCachedExport } from '@/features/find-cached-export'
import { db, pg } from '@/infra/database'
import { schema } from '@/infra/database/schemas'
import { logger } from '@/infra/logger'
import { getSignedStorageUrl } from '@/infra/storage/get-signed-storage-url'
import { uploadFileToStorage } from '@/infra/storage/upload-file-to-storage'
import { stringify } from 'csv-stringify'
import { asc, desc } from 'drizzle-orm'
import { PassThrough, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const log = logger.child({ feature: 'export-links' })

const CACHE_TTL_MS = 15 * 60 * 1000

export type ExportLinksFeatureInput = ExportLinksInput & {
  idempotencyKey?: string
}

type ExportLinksOutput = Result<
  { reportUrl: string; cached: boolean },
  BusinessError
>

export async function exportLinks({
  sortBy,
  sortDirection,
  idempotencyKey,
}: ExportLinksFeatureInput): Promise<ExportLinksOutput> {
  log.info('export.requested', { sortBy, sortDirection, idempotencyKey })

  const snapshot = await readDatasetSnapshot()
  const fingerprint = computeFingerprint({ sortBy, sortDirection }, snapshot)

  const cached = await findCachedExport({ fingerprint, idempotencyKey })

  if (cached) {
    const reportUrl = await getSignedStorageUrl(cached.fileKey)

    log.info('export.cache.hit', { fingerprint, fileKey: cached.fileKey })

    return Result.Ok({ reportUrl, cached: true })
  }

  log.info('export.cache.miss', { fingerprint })

  const orderFn = sortDirection === 'asc' ? asc : desc

  const { sql, params } = db
    .select({
      originalUrl: schema.links.originalUrl,
      shortUrl: schema.links.shortUrl,
      accessCount: schema.links.accessCount,
      createdAt: schema.links.createdAt,
    })
    .from(schema.links)
    .orderBy(orderFn(schema.links[sortBy]), asc(schema.links.id))
    .toSQL()

  const cursor = pg.unsafe(sql, params as string[]).cursor(50)

  const csv = stringify({
    delimiter: ',',
    header: true,
    columns: [
      { key: 'original_url', header: 'Original URL' },
      { key: 'short_url', header: 'Short URL' },
      { key: 'access_count', header: 'Access Count' },
      { key: 'created_at', header: 'Created At' },
    ],
  })

  const uploadStream = new PassThrough()

  const csvPipeline = pipeline(
    cursor,
    new Transform({
      objectMode: true,
      transform(chunks: unknown[], _, cb) {
        for (const chunk of chunks) this.push(chunk)
        cb()
      },
    }),
    csv,
    uploadStream
  )

  const fileKey = `exports/${fingerprint}.csv`

  try {
    const [{ url }] = await Promise.all([
      uploadFileToStorage({
        folder: 'exports',
        fileName: 'links-export.csv',
        fileKey,
        contentType: 'text/csv',
        contentStream: uploadStream,
      }),
      csvPipeline,
    ])

    const expiresAt = new Date(Date.now() + CACHE_TTL_MS)

    await db
      .insert(schema.linkExports)
      .values({
        fingerprint,
        idempotencyKey: idempotencyKey ?? null,
        fileKey,
        params: { sortBy, sortDirection },
        expiresAt,
      })
      .onConflictDoUpdate({
        target: schema.linkExports.fingerprint,
        set: {
          fileKey,
          idempotencyKey: idempotencyKey ?? null,
          expiresAt,
        },
      })

    log.info('export.uploaded', { reportUrl: url, fingerprint, fileKey })

    return Result.Ok({ reportUrl: url, cached: false })
  } catch (error) {
    log.error('export.failed', { err: error })

    return Result.Err(
      BusinessError.create(
        {
          kind: 'STORAGE_UPLOAD_FAILED',
          message: 'Failed to upload export file to storage',
        },
        error
      )
    )
  }
}
