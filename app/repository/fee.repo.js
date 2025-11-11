import {
  pool
} from "../configs/db.config.js";

class FeeRepo {
  constructor() {}

  async createFee(
    args
  ) {
    let con = await pool.getConnection();
    try {
      const {
        fee_code,
        fee_type,
        code,
        descr,
        txn_count,
        total_amt,
      } = args;
      const result = await con.execute('call proc_tran_fee(?,?,?,?,?,?)', [fee_code, fee_type, code, descr, txn_count, total_amt]);
      if (result[0].affectedRows === 0) {
        throw new Error({
          statusCode: 400,
          error: "Bad Request",
          message: "Fee already exists",
        });
      }
      return result[0].insertId;
    } catch (error) {
      throw error.message;
    } finally {
      con.release();
    }
  }
}

export default FeeRepo;
