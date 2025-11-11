import cors from "@fastify/cors";
import fastifyMultipart from "@fastify/multipart";
import Fastify from "fastify";
import path from "path";
import { fileURLToPath } from "url";
import { AppConfig } from "./configs/app.config.js";
import indexRoutes from "./routes/index.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { fastifyAwilixPlugin } from "@fastify/awilix";
import fastifySwagger from "@fastify/swagger";
import scarlarAPI from "@scalar/fastify-api-reference";

const connections = new Set();

const buildApp = async () => {
  const app = Fastify({
    ajv: {
      plugins: [(await import("@fastify/multipart")).ajvFilePlugin],
    },
    logger: {
      level: "info",
      transport: {
        // target: "pino-pretty",
        // options: {
        //   colorize: true,
        //   translateTime: "HH:MM:ss Z",
        //   ignore: "pid,hostname",
        // },
        target: "@fastify/one-line-logger",
      },
      serializers: {
        req(request) {
          return {
            method: request.method,
            url: request.url,
            path: request.routerPath,
            parameters: request.params,
            headers: request.headers,
            body: request.body,
            hostname: request.hostname,
            remoteAddress: request.ip,
            remotePort: request.socket ? request.socket.remotePort : undefined,
          };
        },
        res(reply) {
          return {
            statusCode: reply.statusCode,
            headers:
              typeof reply.getHeaders === "function" ? reply.getHeaders() : {},
          };
        },
      },
    },
  });

  app.register(cors, {
    origin: "*",
    methods: ["POST", "PUT", "GET", "PATCH", "DELETE", "OPTIONS"],
  });
  app.register(fastifyMultipart, {
    limits: {
      fieldNameSize: AppConfig.FIELD_NAME_SIZE,
      fieldSize: AppConfig.FIELD_SIZE,
      fields: AppConfig.FIELDS,
      fileSize: AppConfig.FILE_SIZE,
      files: AppConfig.FILES,
      headerPairs: AppConfig.HEADER_PAIRS,
      parts: AppConfig.PARTS,
    },
    // attachFieldsToBody: true,
  });

  app.register(import("fastify-healthcheck"));
  await app.register(import("@fastify/websocket"));

  app.get("/ws", { websocket: true }, (socket, reply) => {
    socket.on("message", (message) => {
      console.log(message);
      socket.send("Hello from server!");
    });
  });

  app.register(fastifySwagger, {
    swagger: {
      info: {
        title: "Fastify API",
        description: "A Fastify API with JavaScript and Scalar API Reference",
        version: "1.0.0",
        license: "POR",
      },
      host: app.server.address("10.2.6.142:3000"),
      schemes: ["http"],
      consumes: ["application/json"],
      produces: ["application/json"],
    },
  });

  app.register(scarlarAPI, {
    routePrefix: "/docs",
    logLevel: "silent",
    configuration: {
      title: "Fastify API Service Documentation",
      theme: "bluePlanet",
    },
  });
  app.register(indexRoutes, { prefix: "/api/v1" });

  app.register(fastifyAwilixPlugin, {
    disposeOnClose: true,
    disposeOnResponse: true,
    strictBooleanEnforced: true,
  });

  app.setErrorHandler((error, request, reply) => {
    reply.status(error.statusCode || 500).send({
      statusCode: error.statusCode || 500,
      error: error.name || "Internal Server Error",
      message: error.message || "Something went wrong",
    });
  });

  app.setNotFoundHandler((req, reply) => {
    reply.status(404).send({
      statusCode: 404,
      error: "Not Found",
      message: "The requested resource could not be found",
    });
  });

  return app;
};

export default buildApp;
