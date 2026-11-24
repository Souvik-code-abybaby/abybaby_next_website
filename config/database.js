import { Sequelize } from "sequelize";
import mysql2 from "mysql2";
import { envs } from "../config/index";

// Next.js reloads modules in dev mode. Keep ONE Sequelize instance on globalThis
// so we don't open a new connection pool on every reload.
const g = globalThis;

export const sequelize =
  g.__sequelize ??
  new Sequelize(envs.db.database, envs.db.username, envs.db.password, {
    host: envs.db.host,
    port: envs.db.port,
    dialect: envs.db.dialect,
    dialectModule: mysql2, // lets Next.js find the MySQL driver
    pool: {
      max: 5, // was 25: every Next.js instance opens its own pool
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    dialectOptions: {},
    logging: false,
  });

if (process.env.NODE_ENV !== "production") g.__sequelize = sequelize;

export const connect = async () => {
  await sequelize.authenticate();
  console.log(`Connection(${envs.db.dialect}) has been established successfully.`);
};
