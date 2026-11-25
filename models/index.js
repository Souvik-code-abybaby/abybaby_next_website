import { sequelize } from "../config/database";
import Event from "./Event";
import Message from "./message-sent";
import Digital from "./Digital";
import Exhibition from "./Exhibition";
import Activation from "./Activation";
import CaseStudy from "./caseStudy";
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

export { sequelize, Event,Message,Digital,Exhibition ,Activation,CaseStudy};
