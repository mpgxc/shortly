import { listShortenedLinksRouteOptions } from "@/api/dtos/list-shortened-links";
import { listShortenedLinks } from "@/features/list-shortened-links";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

export const listShortenedLinksRoute: FastifyPluginAsyncZod = async (
  server,
) => {
  server.get(
    "/links",
    listShortenedLinksRouteOptions,
    async (request, reply) => {
      const result = await listShortenedLinks(request.query);

      if (!result.isOk) throw result.error;

      return reply.status(200).send(result.value);
    },
  );
};
