import {
  pool
} from "../configs/db.config.js";
import FeeRepo from "../repository/fee.repo.js";
import feeRepo from "../repository/fee.repo.js";


const mappingFee = ['sms', 'atm', 'upi', 'visa']

const validFeeType = (type) => {
  return mappingFee.includes(type)
}

export const processToDatabase = {
  fees: async (type, args) => {
    let connection;
    try {
      const connectionPromise = await pool.getConnection();
      const timoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error("Request timed out"));
        }, 30000);
      });
      connection = await Promise.race([connectionPromise, timoutPromise]);

      let [result] = "";

      const {
        reference_code,
        monthly,
        description,
        dat_file,
        excel_file,
        url_file,
      } = args;

      if (!type) {
        throw new Error(`Parameter Type is invalid`);
      }

      if (!reference_code) {
        throw new Error(`Parameter refence_code is invalid`);
      }

      if (!monthly) {
        throw new Error(`Parameter monthy is invalid`);
      }

      if (!description) {
        throw new Error(`Parameter description is invalid`);
      }

      if (!dat_file) {
        throw new Error(`Parameter dat_file is invalid`);
      }

      if (type !== "sms" && type !== "atm" && type !== "upi" && type !== "visa") {
        throw new Error(`missing type sms or atm or upi or visa`);
      }

      if (typeof type !== "string") {
        throw new Error(`type must be string`);
      }


      [result] = await connection.query(
        `INSERT INTO fees (reference_code, monthly, description, dat_file, excel_file, url_file) VALUES (?,?,?,?,?,?)`,
        [reference_code, monthly, description, dat_file, excel_file, url_file]
      );

      const isValid = validFeeType(type);
      if (!isValid) {
        throw new Error(`type must be sms or atm or upi or visa`);
      }
    
      return result;
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      if (connection) connection.release();
    }
  },
};