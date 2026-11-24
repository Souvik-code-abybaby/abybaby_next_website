// Same idea as your senior's envs file.
// NOTE: no `dotenv` here. Next.js loads .env automatically.
// Paste the other sections (jwt, sms, smtp, aws, s3 ...) back in when you need them.

export const envs = {
  db: {
    host: process.env.MYSQL_HOST || "localhost",
    port: Number(process.env.MYSQL_PORT) || 3306,
    database: process.env.MYSQL_DATABASE,
    username: process.env.MYSQL_USERNAME,
    password: process.env.MYSQL_PASSWORD,
    dialect: process.env.DIALECT || "mysql",
  },
  apiKey: process.env.API_KEY || "",
  passwordSalt: Number(process.env.PASSWORD_SALT_ROUND) || 12,
};
