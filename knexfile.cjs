require("dotenv").config();

// Supabase (remote) needs SSL; a local/Docker Postgres usually does not.
const url = process.env.DATABASE_URL || "";
const isLocal = /@(localhost|127\.0\.0\.1|db)(:|\/)/.test(url);

const config = {
  client: "pg",
  connection: {
    connectionString: url,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  },
  pool: { min: 0, max: 10 },
  migrations: {
    directory: "./src/database/migrations",
    extension: "js",
  },
  seeds: {
    directory: "./src/database/seeds",
    extension: "js",
  },
};

module.exports = {
  development: config,
  production: config,
};
