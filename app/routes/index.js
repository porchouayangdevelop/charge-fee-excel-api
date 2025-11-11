import { FeesController } from "../controllers/fees.controller.js";
import { Schema } from "../schemas/schema.js";

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default async function (fastify) {
  fastify.get(
    "/health",
    {
      schema: {
        tags: ["Health"],
        summary: "healthCheck",
        description: "healthCheck",
        response: {
          200: {
            type: "object",
            properties: {
              status: { type: "string" },
            },
          },
        },
      },
    },
    async (req, reply) => {
      reply.send({ status: "OK" });
    }
  );

  fastify.post("/fees", {
    schema: Schema.upload,
    handler: FeesController.processFile,
  });

  fastify.get(`/download/:filename`, {
    schema: Schema.download,
    handler: FeesController.downloadFile,
  });
}
