import { pino } from "pino";
import { env } from "../config/env.js";

// One JSON logger for the whole API. LOG_LEVEL=silent turns it off (tests).
export const logger = pino({ level: env.LOG_LEVEL });
