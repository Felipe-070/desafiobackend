import "dotenv/config";
import knex from "knex";
// knexfile is CommonJS; the same config is used by the CLI (migrations/seeds) and by the app.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const config = require("../../knexfile.cjs");

const env = process.env.NODE_ENV === "production" ? "production" : "development";
export const db = knex(config[env]);
