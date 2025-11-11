import amqp from "amqplib";
import {
  getRabbitMQConfig,
  rabbitMQConfig,
} from "../configs/rabbitmq.config.js";

class RabbitmqService {
  constructor() {
    this.connection = null;
    this.channels = {};
    this.initialized = false;
    this.separator = "-".repeat(100);
  }
  async init() {
    try {
      this.connection = await amqp.connect(rabbitMQConfig.url);
      this.initialized = true;
      console.log(this.separator);
      console.log("🐰 Connected to RabbitMQ");
      console.log(this.separator);
      this.connection.on("error", (error) => {
        console.error("RabbitMQ connection error:", error);
        this.initialized = false;
      });
      this.connection.on("close", () => {
        console.log("😭 RabbitMQ connection closed");
        this.initialized = false;
      });
      return this.connection;
    } catch (error) {
      console.error("Connection to RabbitMQ failed:", error);
      throw error;
    }
  }

  async getChannel(queueType) {
    if (!this.initialized) {
      await this.init();
    }

    if (!this.channels[queueType]) {
      try {
        const queueConfig = getRabbitMQConfig(queueType);
        if (!queueConfig) {
          throw new Error(
            `You've got QueueConfig as queueType : ${queueType} is not configuration`
          );
        }

        const channel = await this.connection.createChannel();

        await channel.assertExchange(queueConfig.exchange, "direct", {
          durable: true,
        });
        await channel.assertQueue(queueConfig.queue, { durable: true });
        await channel.bindQueue(
          queueConfig.queue,
          queueConfig.exchange,
          queueConfig.routingKey
        );

        this.channels[queueType] = channel;
        console.log(`Channel created for ${queueType} fees`);
        console.log(this.separator);
      } catch (error) {
        console.error();
        throw error;
      }
    }
    return this.channels[queueType];
  }

  async close() {
    try {
      for (const queueType in this.channels) {
        await this.channels[queueType].close();
      }
      this.channels = {};

      if (this.connection) {
        await this.connection.close();
        this.connection = null;
      }
      this.initialized = false;
      console.log("Connection closed");
    } catch (error) {
      console.error();
      throw error;
    }
  }

  async publishMessage(queueType, message) {
    try {
      const channel = await this.getChannel(queueType);
      const queueConfig = await getRabbitMQConfig(queueType);
      if (!queueConfig) {
        throw new Error(
          `You've got QueueConfig as queueType : ${queueType} is not configuration`
        );
      }
      const msg = Buffer.from(JSON.stringify(message));
      const published = await channel.publish(
        queueConfig.exchange,
        queueConfig.routingKey,
        msg,
        {
          persistent: true,
        }
      );
      console.log(
        `💻 Message ${JSON.stringify(message)} published to ${
          getRabbitMQConfig(queueType).queue
        } queue`
      );
      console.log(this.separator);
      return published;
    } catch (error) {
      console.error();
      throw error;
    }
  }

  async consumeMessage(queueType, callback) {
    try {
      const channel = await this.getChannel(queueType);

      if (!getRabbitMQConfig(queueType)) {
        throw new Error(
          `You've got QueueConfig as queueType : ${queueType} is not configuration`
        );
      }

      await channel.assertQueue(getRabbitMQConfig(queueType).queue, {
        durable: true,
      });
      await channel.assertExchange(
        getRabbitMQConfig(queueType).exchange,
        "direct",
        { durable: true }
      );
      await channel.bindQueue(
        getRabbitMQConfig(queueType).queue,
        getRabbitMQConfig(queueType).exchange,
        getRabbitMQConfig(queueType).routingKey
      );

      const queueInfo = await channel.checkQueue(
        getRabbitMQConfig(queueType).queue
      );
      console.log(
        `⏰ Queue ${getRabbitMQConfig(queueType).queue} has ${
          queueInfo.messageCount
        } messages waiting`
      );
      console.log(this.separator);

      const opts = {
        noAck: false,
        // consumerTag: `${queueType}-consumer`,
      };

      await channel.consume(
        getRabbitMQConfig(queueType).queue,
        (msg) => {
          // console.log(msg);

          if (msg) {
            try {
              const rawCount = msg.content.toString();
              const content = JSON.parse(rawCount);
              callback(content, () => {
                channel.ack(msg);
              });
            } catch (parseError) {
              console.log(this.separator);
              console.error(
                `😂 Error parsing message from ${queueType} queue:`,
                parseError
              );
              console.log(this.separator);
              console.error(
                `😂 Problem message content: ${msg.content.toString()}`
              );
              console.log(this.separator);
              // Acknowledge malformed messages to remove them from the queue
              channel.ack(msg);
              throw parseError;
            }
          } else {
            console.log(this.separator);
            console.log(
              `👈🏼 Received null message from ${queueType} queue - queue may be closing`
            );
            console.log(this.separator);
          }
        },
        opts
      );
    } catch (error) {
      console.log(this.separator);
      console.error(
        `🕹 Error consumer message from ${queueType} queue : ${error}`
      );
      console.log(this.separator);
      throw error;
    }
  }
  getRabbitMQConfig(queueType) {
    return getRabbitMQConfig(queueType);
  }
}

export default new RabbitmqService();
