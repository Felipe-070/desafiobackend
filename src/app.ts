import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import swaggerUi from "swagger-ui-express";
import { openapi } from "./docs/openapi";
import { errorHandler } from "./http";
import contents from "./routes/contents";
import courses from "./routes/courses";
import modules from "./routes/modules";
import reports from "./routes/reports";
import users from "./routes/users";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/users", users);
app.use("/api/courses", courses);
app.use("/api/modules", modules);
app.use("/api/contents", contents);
app.use("/api/reports", reports);

app.get("/docs.json", (_req, res) => res.json(openapi));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

// Serve the React build (copied to ./public by the Dockerfile / `npm run build:all`).
const publicDir = path.join(__dirname, "..", "public");
const indexFile = path.join(publicDir, "index.html");
if (fs.existsSync(indexFile)) {
  app.use(express.static(publicDir));
  // SPA fallback: any other GET that is not API/docs returns index.html (React Router handles it)
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api") && !req.path.startsWith("/docs")) {
      return res.sendFile(indexFile);
    }
    next();
  });
} else {
  app.get("/", (_req, res) => res.json({ name: "Course Management API", docs: "/docs" }));
}

app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler);
