import { index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { uuidv7 } from 'uuidv7'

export const linkExports = pgTable(
  'link_exports',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    fingerprint: text('fingerprint').notNull().unique(),
    idempotencyKey: text('idempotency_key'),
    fileKey: text('file_key').notNull(),
    params: jsonb('params').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    expiresAt: timestamp('expires_at').notNull(),
  },
  table => ({
    idempotencyKeyIdx: index('link_exports_idempotency_key_idx').on(
      table.idempotencyKey
    ),
    expiresAtIdx: index('link_exports_expires_at_idx').on(table.expiresAt),
  })
)
