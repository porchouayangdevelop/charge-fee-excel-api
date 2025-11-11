// import { rabbitMQConfig,getRabbitMQConfig } from "../configs/rabbitmq.config.js";
import { processToDatabase } from "../services/process.service.js";
import rabbitmq from "../services/rabbitmq.service.js";

const proccessCounsmer = async (msg) => {
  try {
    console.log(`🔄 processing ${msg.feeType}...`);
    const { feeType, filename, recordsTotal, summaryTotal, feeDesc } = msg;

    const monthly = feeDesc.substring(feeDesc.lastIndexOf(" ") + 1);

    // const processToDatabase
    const args = {
      reference_code: feeType.toUpperCase() + monthly.replace("/", ""),
      monthly,
      description: feeDesc,
      dat_file: filename,
      excel_file: "",
      url_file: "",
    };

    if (!feeDesc) {
      throw new Error(`Parameter feeDesc is invalid`);
    }

    const rows = await processToDatabase.fees(feeType, args);

    console.info(`InsertId: ${rows.insertId}`);
    console.info(`Effected Rows: ${rows.affectedRows}`);
    console.log(`-`.repeat(100));

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const issuccess = Math.random() > 0.05;
    if (issuccess) {
      // console.log(`✅ Task processed ${sms}`);

      return {
        ...msg,
        status: "completed",
        completedAt: new Date().toISOString(),
      };
    } else {
      console.log(`❌ Task failed ${JSON.stringify(msg)}`);
      return {
        ...msg,
        status: "failed",
        completedAt: new Date().toISOString(),
      };
    }
  } catch (error) {
    console.error("😂 Error processing SMS:", error.message);
    throw error;
  }
};

const startConsumer = async () => {
  try {
    const smsConfig = rabbitmq.getRabbitMQConfig("sms");
    const channel = await rabbitmq.getChannel("sms");
    await channel.assertQueue(smsConfig.queue, { durable: true });
    // consume message from queue and process it with sms
    await rabbitmq.consumeMessage("sms", async (message, ack) => {
      console.log(`📥 Received SMS task ${JSON.stringify(message)}`);
      console.log(`-`.repeat(100));

      try {
        await proccessCounsmer(message);
        ack();
        console.log(
          `🚀 Consumer service started and listening on queue: ${smsConfig.queue}`
        );
        console.log(`-`.repeat(100));
      } catch (error) {
        ack();
        console.error(error);
        throw error;
      }
    });

    const atmConfig = rabbitmq.getRabbitMQConfig("atm");
    const channel2 = await rabbitmq.getChannel("atm");
    await channel2.assertQueue(atmConfig.queue, { durable: true });
    // consume message from queue and process it with atm
    await rabbitmq.consumeMessage("atm", async (message, ack) => {
      console.log(`📥 Received SMS task ${JSON.stringify(message)}`);
      console.log(`-`.repeat(100));
      try {
        // await rabbitmq.init();
        await proccessCounsmer(message);
        ack();
        console.log(`-`.repeat(100));
        console.log(
          `🚀 Consumer service started and listening on queue: ${atmConfig.queue}`
        );
      } catch (error) {
        ack();
        console.error(error);
        throw error;
      }
    });

    const shutdown = async () => {
      console.log(`🛑 Shutting down consumer service ...`);
      await rabbitmq.close();
      process.exit(0);
    };

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

export { startConsumer };
