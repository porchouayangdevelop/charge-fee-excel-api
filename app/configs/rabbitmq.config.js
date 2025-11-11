import { AppConfig } from "./app.config.js";

const rabbitMQConfig = {
  url: `amqp://${AppConfig.RABBITMQ_USER}:${AppConfig.RABBITMQ_PASSWORD}@${AppConfig.RABBITMQ_HOST}`,
  sms: {
    queue: AppConfig.RABBITMQ_SMS_QUEUE,
    exchange: AppConfig.RABBITMQ_SMS_EXCHANGE,
    routingKey: AppConfig.RABBITMQ_SMS_ROUTING_KEY,
  },
  atm: {
    queue: AppConfig.RABBITMQ_ATM_QUEUE,
    exchange: AppConfig.RABBITMQ_ATM_EXCHANGE,
    routingKey: AppConfig.RABBITMQ_ATM_ROUTING_KEY,
  },
};

const getRabbitMQConfig = (queueType) => {
  return rabbitMQConfig[queueType];
};

export { getRabbitMQConfig, rabbitMQConfig };
