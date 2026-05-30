import type { ShortenLinkInput } from "@/api/dtos/shorten-link";
import { BusinessError } from "@/common/business-error";
import { Result } from "@/common/helpers";
import { db } from "@/infra/database";
import { schema } from "@/infra/database/schemas";
import { logger } from "@/infra/logger";
import { eq } from "drizzle-orm";
import { generateSlug } from "./generate-slug";

const log = logger.child({ feature: "shorten-link" });

type Link = typeof schema.links.$inferSelect;

type ShortenLinkOutput = Result<
  {
    link: Link;
    created: boolean;
  },
  BusinessError
>;

const MAX_SLUG_RETRIES = 3;
const POSTGRES_UNIQUE_VIOLATION = "23505";
const ORIGINAL_URL_CONSTRAINT = "links_original_url_unique";

type PostgresUniqueError = {
  code: string;
  constraint_name?: string;
};

const isUniqueViolation = (e: unknown): e is PostgresUniqueError =>
  typeof e === "object" &&
  e !== null &&
  "code" in e &&
  (e as { code: string }).code === POSTGRES_UNIQUE_VIOLATION;

const findByOriginalUrl = async (originalUrl: string) => {
  const [link] = await db
    .select()
    .from(schema.links)
    .where(eq(schema.links.originalUrl, originalUrl))
    .limit(1);

  return link ?? null;
};

/**
 * Não é melhor estrágia para evitar colisões de slug, mas é simples e
 * deve ser suficiente para a maioria dos casos, dado o tamanho do slug
 * e a baixa probabilidade de colisões.
 */
export async function shortenLink({
  originalUrl,
}: ShortenLinkInput): Promise<ShortenLinkOutput> {
  log.info("shorten.requested", { originalUrl });

  const existing = await findByOriginalUrl(originalUrl);

  if (existing) {
    log.info("shorten.idempotent_hit", {
      originalUrl,
      shortUrl: existing.shortUrl,
    });

    return Result.Ok({
      link: existing,
      created: false,
    });
  }

  for (let attempt = 1; attempt <= MAX_SLUG_RETRIES; attempt++) {
    const shortUrl = generateSlug();

    try {
      const [link] = await db
        .insert(schema.links)
        .values({ originalUrl, shortUrl })
        .returning();

      log.info("shorten.created", { originalUrl, shortUrl });

      return Result.Ok({
        link,
        created: true,
      });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;

      if (error.constraint_name === ORIGINAL_URL_CONSTRAINT) {
        const winner = await findByOriginalUrl(originalUrl);

        if (winner) {
          log.warn("shorten.race_resolved", {
            originalUrl,
            shortUrl: winner.shortUrl,
          });

          return Result.Ok({
            link: winner,
            created: false,
          });
        }

        log.error("shorten.race_inconsistent", { originalUrl, err: error });

        throw error;
      }

      log.warn("shorten.slug_collision", { attempt, shortUrl });

      const isLastAttempt = attempt === MAX_SLUG_RETRIES;

      if (isLastAttempt) break;
    }
  }

  log.error("shorten.slug_retries_exhausted", {
    originalUrl,
    attempts: MAX_SLUG_RETRIES,
  });

  return Result.Err(
    BusinessError.create({
      kind: "SLUG_GENERATION_FAILED",
      message: "Failed to generate a unique short URL after retries",
    }),
  );
}
