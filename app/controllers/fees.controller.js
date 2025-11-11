import fs, {
  promises as fsPromises
} from "fs";
import path from "path";
import {
  fileURLToPath
} from "url";
import rabbitmqService from "../services/rabbitmq.service.js";
import {
  createAndExport
} from "../utils/fees-export.js";
import {
  parsedFees
} from "../utils/process-fees.js";
const _filename = fileURLToPath(
  import.meta.url);
const _dirname = path.dirname(_filename);

const uploadDirSMS = path.join(process.cwd(), "resources", "uploads", "sms");
const uploadDirATM = path.join(process.cwd(), "resources", "uploads", "atm");
const uploadDirUPI = path.join(process.cwd(), "resources", "uploads", "upi");
const uploadDirVISA = path.join(process.cwd(), "resources", "uploads", "visa");

const FeesController = {
  async processFile(req, reply) {
    let validFeeType;
    try {
      if (
        !req.headers["content-type"] ||
        !req.headers["content-type"].includes("multipart/form-data")
      ) {
        return reply.code(400).send({
          statusCode: 400,
          error: "Bad Request",
          message: "Content-Type must be multipart/form-data",
        });
      }

      const chunks = [];

      for await (const chunk of req.raw) {
        chunks.push(chunk);
      }

      const buffer = Buffer.concat(chunks);

      const boundaryMatch = (req.headers["content-type"] || "").match(
        /boundary=(?:"([^"]+)"|([^;]+))/i
      );

      if (!boundaryMatch) {
        const dtStr = buffer.toString("utf8", 0, 1000);
        const possibleBoundary = dtStr.split("\r\n")[0];
        if (!possibleBoundary.endsWith("--")) {
          return reply.status(400).send({
            statusCode: 400,
            error: "Bad Request",
            message: "Invalid file format",
          });
        }
        const boundary = possibleBoundary.slice(2);
        const parts = buffer.toString("utf8").split(`${boundary}`);
        let filename = null;
        let fileData = null;
        for (const part of parts) {
          if (part.includes("filename=")) {
            const filenameMatch = part.match(/filename="([^"]+)"/);
            if (filenameMatch) {
              filename = filenameMatch[1];

              const headerEndPos = part.indexOf("\r\n\r\n");
              if (headerEndPos > 0) {
                fileData = part.substring(headerEndPos + 4);
                if (fileData.endsWith("--\r\n")) {
                  fileData = fileData.substring(0, fileData.length - 4);
                }
                break;
              }
            }
          }
        }
        if (!filename || !fileData) {
          throw new Error({
            statusCode: 400,
            error: "Bad Request",
            message: "Invalid file format",
          });
        }

        const uploadDir = path.join(process.cwd(), "resources", "uploads");

        const filePath = path.join(uploadDir, filename);
        await fsPromises.writeFile(filePath, fileData);

        const records = parsedFees(fileData);

        return {
          message: "File uploaded and processed successfully",
          filename,
          recordsTotal: records.length,
          records: records.slice(0, 3),
        };
      } else {
        const boundary = boundaryMatch[1] || boundaryMatch[2];
        const parts = buffer.toString("utf8").split(`${boundary}`);
        let filename = null;
        let fileData = null;
        for (const part of parts) {
          if (part.includes("filename=")) {
            const filenameMatch = part.match(/filename="([^"]+)"/);
            if (filenameMatch) {
              filename = filenameMatch[1];

              const headerEndPos = part.indexOf("\r\n\r\n");
              if (headerEndPos > 0) {
                fileData = part.substring(headerEndPos + 4);
                if (fileData.endsWith("--\r\n")) {
                  fileData = fileData.substring(0, fileData.length - 4);
                }
                break;
              }
            }
          }
        }
        if (!filename || !fileData) {
          throw new Error({
            statusCode: 400,
            error: "Bad Request",
            message: "Invalid file format",
          });
        }

        const records = parsedFees(fileData);
        validFeeType = records.feeType;
        let exportDir;
        if (validFeeType === "sms") {
          exportDir = uploadDirSMS;
        } else if (validFeeType === "atm") {
          exportDir = uploadDirATM;
        } else if (validFeeType === "upi") {
          exportDir = uploadDirUPI;
        } else if (validFeeType === "visa") {
          exportDir = uploadDirVISA;
        } else {
          throw new Error("Invalid fee type must be sms or atm or upi or visa");
        }

        const filePath = path.join(exportDir, filename);
        await fsPromises.writeFile(filePath, fileData);

        if (validFeeType !== "sms" && validFeeType !== "atm") {
          throw new Error("Invalid fee type must be sms or atm");
        }

        // create message to rabbitmq
        const message = {
          feeType: records.feeType,
          filename,
          recordsTotal: records.count,
          summaryTotal: records.totalAmount,
          feeDesc: records.feeDesc,
        };

        // data export to excel
        const edata = {
          data: {
            detailData: mappingRecords(records.dataError),
          },
          summaryData: {
            totalRecords: records.count,
            totalAmount: records.totalAmount,
          },
        };
        // export file to excel
        let resultEx;

        if (validFeeType === "sms") {
          if (typeof validFeeType !== "string") {
            throw new Error("Invalid fee type must be string");
          }
          // publish message to rabbitmq
          await rabbitmqService.publishMessage(validFeeType, message);

          // export file to excel for sms
          resultEx = await createAndExport(
            validFeeType,
            edata,
            records.feeDesc
            .substring(records.feeDesc.lastIndexOf(" ") + 1)
            .replace("/", "-")
          );
        } else if (validFeeType === "atm") {
          if (typeof validFeeType !== "string") {
            throw new Error("Invalid fee type must be string");
          }
          // publish message to rabbitmq
          await rabbitmqService.publishMessage(validFeeType, message);

          // export file to excel atm
          resultEx = await createAndExport(
            validFeeType,
            edata,
            records.feeDesc
            .substring(records.feeDesc.lastIndexOf(" ") + 1)
            .replace("/", "-")
          );
        } else if (validFeeType === "upi") {
          if (typeof validFeeType !== "string") {
            throw new Error("Invalid fee type must be string");
          }
          // publish message to rabbitmq
          await rabbitmqService.publishMessage(validFeeType, message);

          // export file to excel upi
          resultEx = await createAndExport(
            validFeeType,
            edata,
            records.feeDesc
            .substring(records.feeDesc.lastIndexOf(" ") + 1)
            .replace("/", "-")
          );
        } else if (validFeeType === "visa") {
          if (typeof validFeeType !== "string") {
            throw new Error("Invalid fee type must be string");
          }
          // publish message to rabbitmq
          await rabbitmqService.publishMessage(validFeeType, message);

          // export file to excel visa
          resultEx = await createAndExport(
            validFeeType,
            edata,
            records.feeDesc
            .substring(records.feeDesc.lastIndexOf(" ") + 1)
            .replace("/", "-")
          );
        }

        return {
          message: "File uploaded and processed successfully",
          filename,
          recordsTotal: records.count,
          summaryTotal: records.totalAmount,
          downloadUrl: resultEx.downloadUrl,
        };
      }
    } catch (error) {
      console.error(error);
      reply.status(500).send({
        statusCode: 500,
        error: "Internal Server Error",
        message: error.message,
      });
    }
  },

  async downloadFile(req, reply) {
    try {
      const {
        filename
      } = req.params;
      if (!filename) throw new Error("filename is invalid");

      const fileUrl = path.join(
        process.cwd(),
        "resources",
        "exports",
        "sms",
        filename
      );
      if (fs.readFileSync(fileUrl)) {
        const stat = fs.statSync(fileUrl);

        // Set appropriate headers
        reply.header(
          "Content-Disposition",
          `attachment; filename="${filename}"`
        );
        reply.header("Content-Length", stat.size);

        // Create a read stream and pipe it to the reply
        const fileStream = fs.createReadStream(fileUrl);
        return reply.send(fileStream);
      } else {
        return reply.code(404).send({
          error: "File not found"
        });
      }
    } catch (error) {
      console.error(error);
      return reply
        .code(500)
        .send({
          error: "Internal server error",
          message: error.message
        });
    }
  },
};
const mappingRecords = (records) => {
  return records.map((record) => {
    return {
      account: record.account,
      seq: record.seq,
      fee: record.fee,
      ccy: record.ccy,
      ccy2: record.ccy2,
      branch: record.branch,
      num: record.num,
      amount: record.amount,
      feeDesc: record.feeDesc,
      errorCode: record.errorCode,
      errorDesc: record.errorDesc,
      ci: record.ci,
    };
  });
};
export {
  FeesController
};