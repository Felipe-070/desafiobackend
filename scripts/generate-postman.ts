// Generates docs/postman_collection.json from the OpenAPI spec.
import fs from "node:fs";
import path from "node:path";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Converter = require("openapi-to-postmanv2");
import { openapi } from "../src/docs/openapi";

Converter.convert({ type: "json", data: openapi }, { folderStrategy: "Tags" }, (_e: unknown, result: any) => {
  if (!result.result) throw new Error(result.reason);
  const collection = result.output[0].data;
  collection.variable = [{ key: "baseUrl", value: "http://localhost:3000" }];
  const out = path.join(__dirname, "..", "docs", "postman_collection.json");
  fs.writeFileSync(out, JSON.stringify(collection, null, 2));
  fs.writeFileSync(path.join(__dirname, "..", "docs", "openapi.json"), JSON.stringify(openapi, null, 2));
  console.log("Written", out);
});
