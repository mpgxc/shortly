import type { ListShortenedLinksInput } from "@/api/dtos/list-shortened-links";
import type { BusinessError } from "@/common/business-error";
import { Result } from "@/common/helpers";
import { db } from "@/infra/database";
import { schema } from "@/infra/database/schemas";
import { logger } from "@/infra/logger";
import { asc, count, desc } from "drizzle-orm";

const log = logger.child({ feature: "list-shortened-links" });

type Link = typeof schema.links.$inferSelect;

type ListShortenedLinksOutput = Result<
  {
    links: Link[];
    total: number;
  },
  BusinessError
>;

export async function listShortenedLinks({
  page,
  pageSize,
  sortBy,
  sortDirection,
}: ListShortenedLinksInput): Promise<ListShortenedLinksOutput> {
  log.info("list.requested", { page, pageSize, sortBy, sortDirection });

  const orderFn = sortDirection === "asc" ? asc : desc;
  const orderColumn = schema.links[sortBy];

  const [links, [{ total }]] = await Promise.all([
    db
      .select()
      .from(schema.links)
      .orderBy(orderFn(orderColumn))
      .offset((page - 1) * pageSize)
      .limit(pageSize),

    db.select({ total: count(schema.links.id) }).from(schema.links),
  ]);

  log.info("list.completed", { total, returned: links.length });

  return Result.Ok({ links, total });
}
