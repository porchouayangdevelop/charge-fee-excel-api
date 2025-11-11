export const Schema = {
  upload: {
    tags: ["Uploads"],
    summary: "uploadFile",
    description: "uploadFile",
    consumes: ["multipart/form-data"],
    produces: ["application/json"],
    body: {
      type: "string",
      required: ["file"],
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
      },
    },
    response: {
      200: {
        type: "object",
        properties: {
          message: { type: "string" },
          filename: { type: "string" },
          recordsTotal: { type: "integer" },
          summaryTotal: { type: "integer" },
          downloadUrl: { type: "string" },
        },
      },
      400: {
        type: "object",
        properties: {
          statusCode: { type: "integer" },
          error: { type: "string" },
          message: { type: "string" },
        },
      },
      500: {
        type: "object",
        properties: {
          statusCode: { type: "integer" },
          error: { type: "string" },
          message: { type: "string" },
        },
      },
    },
  },
  download: {
    tags: ["Downloads"],
    summary: "downloadFile",
    description: "downloadFile",
    consumes: ["application/json"],
    produces: ["application/json"],
    params: {
      type: "object",
      required: ["filename"],
      properties: {
        filename: {
          type: "string",
        },
      },
    },
    response: {
      200: {
        type: "object",
        properties: {
          message: { type: "string" },
          data: { type: "string" },
        },
      },
      400: {
        type: "object",
        properties: {
          statusCode: { type: "integer" },
          error: { type: "string" },
          message: { type: "string" },
        },
      },
      500: {
        type: "object",
        properties: {
          statusCode: { type: "integer" },
          error: { type: "string" },
          message: { type: "string" },
        },
      },
    },
  },
};
