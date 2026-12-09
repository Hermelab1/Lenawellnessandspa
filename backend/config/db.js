const { Sequelize } = require("sequelize");
const sql = require("mssql");

// ---------- MySQL Environment ----------
const DB_NAME = process.env.DB_NAME;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_HOST = process.env.DB_HOST;
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_DIALECT = process.env.DB_DIALECT || "mysql";

// ---------- MySQL (Sequelize) ----------
let sequelizeInstance = null;

async function initSequelize() {
  if (sequelizeInstance) return sequelizeInstance;

  // Validate required configuration
  const required = {
    DB_NAME,
    DB_USER,
    DB_PASSWORD,
    DB_HOST,
    DB_PORT,
  };

  for (const [key, value] of Object.entries(required)) {
    if (!value || (key === "DB_PORT" && !Number.isInteger(value))) {
      throw new Error(`Missing or invalid environment variable: ${key}`);
    }
  }

  console.log("Connecting to MySQL...");
  console.log(`MySQL host: ${DB_HOST}`);
  console.log(`MySQL port: ${DB_PORT}`);
  console.log(`MySQL database: ${DB_NAME}`);

  const useSSL = process.env.DB_SSL === "true";

  sequelizeInstance = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: DB_DIALECT,
    logging: false,

    define: {
      freezeTableName: true,
    },

    dialectOptions: useSSL
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false, // Required for Aiven's self-signed certs
          },
        }
      : {},

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });

  try {
    await sequelizeInstance.authenticate();
    console.log("✅ MySQL database connected successfully!");

    return sequelizeInstance;
  } catch (error) {
    sequelizeInstance = null;
    console.error("❌ MySQL connection failed:", error.message);
    throw error;
  }
}

// ---------- SQL Server (MSSQL) ----------

const [serverHost, instanceName] = (process.env.DB_SERVERNAME || "").split(
  "\\",
);

const mssqlConfig = {
  user: process.env.DB_USERSQL,
  password: process.env.DB_PASSWORDSQL,
  server: serverHost || "localhost",
  database: process.env.DB_NAMESQL || "PEDSPMS",

  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },

  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },

  connectionTimeout: 15000,
  requestTimeout: 60000,
};

if (instanceName) {
  mssqlConfig.options.instanceName = instanceName;
} else {
  mssqlConfig.port = Number(process.env.DB_PORTSQL) || 1433;
}

let mssqlPoolPromise = null;

function getMssqlPool() {
  if (!mssqlPoolPromise) {
    mssqlPoolPromise = new sql.ConnectionPool(mssqlConfig)
      .connect()
      .then((pool) => {
        console.log("✅ SQL Server connected successfully");

        pool.on("error", (err) => {
          console.error("MSSQL pool error:", err.message);
          mssqlPoolPromise = null;
        });

        return pool;
      })
      .catch((err) => {
        console.error("❌ SQL Server connection failed:", err.message);

        mssqlPoolPromise = null;
        throw err;
      });
  }

  return mssqlPoolPromise;
}

module.exports = {
  initSequelize,
  getMssqlPool,
  sql,
};
