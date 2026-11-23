import { sequelize } from "@/config/database";
import Enquiry from "./Enquiry";

const g = globalThis;

// Creates missing tables once per server start.
// For a live company site, switch to migrations (sequelize-cli) later.
export function initDb() {
  if (!g.__dbReady) {
    g.__dbReady = sequelize.sync().catch((err) => {
      g.__dbReady = undefined; // allow a retry on the next request
      throw err;
    });
  }
  return g.__dbReady;
}

export { sequelize, Enquiry };
