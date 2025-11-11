import { config } from "dotenv";

config({
  path:
    process.env.NODE_ENV === "production"
      ? ".env.production"
      : process.env.NODE_ENV === "development"
      ? ".env.local"
      : ".env",
});

const AppConfig = {
  // server
  PORT: process.env.PORT,
  HOST: process.env.HOST,

  // Database
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASS,
  DB_NAME: process.env.DB_NAME,
  CONNECTION_TIMEOUT: process.env.CONNECTION_TIMEOUT,
  CONNECTION_LIMIT: process.env.CONNECTION_LIMIT,
  WAITFOR_CONNECTIONS: process.env.WAITFOR_CONNECTIONS,

  POOL_MAX: process.env.POOL_MAX,
  POOL_MIN: process.env.POOL_MIN,
  POOL_ACQUIRE: process.env.POOL_ACQUIRE,
  POOL_IDLE: process.env.POOL_IDLE,

  // S3 aws
  // AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  // AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  // AWS_REGION: process.env.AWS_REGION,
  // AWS_BUCKET_NAME: process.env.AWS_BUCKET_NAME,
  // AWS_BUCKET_URL: process.env.AWS_BUCKET_URL,

  // Serverless aws-lambda
  // AWS_LAMBDA_FUNCTION_NAME: process.env.AWS_LAMBDA_FUNCTION_NAME,
  // AWS_LAMBDA_FUNCTION_ARN: process.env.AWS_LAMBDA_FUNCTION_ARN,
  // AWS_LAMBDA_FUNCTION_VERSION: process.env.AWS_LAMBDA_FUNCTION_VERSION,
  // AWS_LAMBDA_FUNCTION_MEMORY_SIZE: process.env.AWS_LAMBDA_FUNCTION_MEMORY_SIZE,
  // AWS_LAMBDA_FUNCTION_TIMEOUT: process.env.AWS_LAMBDA_FUNCTION_TIMEOUT,
  // AWS_LAMBDA_FUNCTION_HANDLER: process.env.AWS_LAMBDA_FUNCTION_HANDLER,
  // AWS_LAMBDA_FUNCTION_RUNTIME: process.env.AWS_LAMBDA_FUNCTION_RUNTIME,
  // AWS_LAMBDA_FUNCTION_DESCRIPTION: process.env.AWS_LAMBDA_FUNCTION_DESCRIPTION,
  // AWS_LAMBDA_FUNCTION_ROLE: process.env.AWS_LAMBDA_FUNCTION_ROLE,
  // AWS_LAMBDA_FUNCTION_LAST_MODIFIED:
  //   process.env.AWS_LAMBDA_FUNCTION_LAST_MODIFIED,
  // AWS_LAMBDA_FUNCTION_CODE_SIZE: process.env.AWS_LAMBDA_FUNCTION_CODE_SIZE,

  // upload
  UPLOAD_LIMIT: process.env.UPLOAD_LIMIT,
  UPLOAD_PATH: process.env.UPLOAD_PATH,
  UPLOAD_URL: process.env.UPLOAD_URL,

  // download
  DOWNLOAD_PATH: process.env.DOWNLOAD_PATH,
  DOWNLOAD_URL: process.env.DOWNLOAD_URL,

  // filesize
  FIELD_NAME_SIZE: process.env.FIELD_NAME_SIZE,
  FIELD_SIZE: process.env.FIELD_SIZE,
  FIELDS: process.env.FIELDS,
  FILE_SIZE: process.env.FILE_SIZE,
  FILES: process.env.FILES,
  HEADER_PAIRS: process.env.HEADER_PAIRS,
  PARTS: process.env.PARTS,

  // rabbitmq configuration
  RABBITMQ_HOST: process.env.RABBITMQ_HOST,
  RABBITMQ_PORT: process.env.RABBITMQ_PORT,
  RABBITMQ_USER: process.env.RABBITMQ_USER,
  RABBITMQ_PASSWORD: process.env.RABBITMQ_PASS,
  // sms queue
  RABBITMQ_SMS_QUEUE: process.env.RABBITMQ_SMS_QUEUE,
  RABBITMQ_SMS_EXCHANGE: process.env.RABBITMQ_SMS_EXCHANGE,
  RABBITMQ_SMS_ROUTING_KEY: process.env.RABBITMQ_SMS_ROUTING_KEY,
  // atm queue
  RABBITMQ_ATM_QUEUE: process.env.RABBITMQ_ATM_QUEUE,
  RABBITMQ_ATM_EXCHANGE: process.env.RABBITMQ_ATM_EXCHANGE,
  RABBITMQ_ATM_ROUTING_KEY: process.env.RABBITMQ_ATM_ROUTING_KEY,
};

export { AppConfig };
