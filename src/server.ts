import "dotenv/config";
import { app } from "./app";
import { db } from "./config/db";

const port = Number(process.env.PORT) || 3000;

async function main() {
  await db.raw("select 1"); // fail fast if the database is unreachable
  app.listen(port, () => console.log(`API running on http://localhost:${port}  (docs: /docs)`));
}

main().catch((err) => {
  console.error("Could not start:", err.message);
  process.exit(1);
});
