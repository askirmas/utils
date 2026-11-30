import { doEnv } from "./env";
import envSchema from "./env-test.schema.json";

export {
  mongoUrl
};

const {
  MONGO_DB
} = doEnv(envSchema)
, mongoUrl = MONGO_DB
