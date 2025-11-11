import mysql from "mysql2/promise";
import { AppConfig } from "./app.config.js";

const pool = mysql.createPool({
  host: AppConfig.DB_HOST,
  port: AppConfig.DB_PORT,
  user: AppConfig.DB_USER,
  password: AppConfig.DB_PASSWORD,
  database: AppConfig.DB_NAME,
  connectTimeout: AppConfig.CONNECTION_TIMEOUT || 10000,
  connectionLimit: AppConfig.CONNECTION_LIMIT || 10,
  waitForConnections: AppConfig.WAITFOR_CONNECTIONS || true,

  pool: {
    max: AppConfig.POOL_MAX,
    min: AppConfig.POOL_MIN,
    acquire: AppConfig.POOL_ACQUIRE,
    idle: AppConfig.POOL_IDLE,
  },
});

const initialConnection = async () => {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log("😁 Connected to the database!");
    console.log(`-`.repeat(100));
  } catch (error) {
    console.error("Error connecting to the database:", error);
    process.exit(1);
  } finally {
    if (connection) connection.release();
  }
};

const checkConnection = async () => {
  try {
    await pool.query('SELECT 1');
    console.log("😁 Connected to the database!");
  } catch (error) {
    console.error("Error connecting to the database:", error);
  }
};

const executeQuery = async (queryType, query, params = {}) => {
  let connection = await pool.getConnection();
  let [result] = "";
  try {
    switch (queryType) {
      case "query":
        result = await connection.query(query, params);
      case "execute":
        result = await connection.execute(query, params);
        break;
      default:
        throw new Error(`Invalid query type: ${queryType}`);
    }
    return result[0];
  } catch (error) {
    console.error(`Error executing query: ${error.message}`);
    await closePool();
    throw error;
  } finally {
    if (connection) connection.release();
  }
};

const closePool = async () => {
  await pool.end();
};

export { closePool, executeQuery, initialConnection, pool };
