import { Router } from "express";
import { z, ZodObject, ZodRawShape } from "zod";
import { db } from "./config/db";
import { HttpError, parseId, wrap } from "./http";

/**
 * Generic CRUD router for a table.
 * createSchema validates POST (all required fields); PUT/PATCH accept partial fields.
 */
export function crudRouter<T extends ZodRawShape>(table: string, createSchema: ZodObject<T>) {
  const router = Router();
  const updateSchema = createSchema.partial();

  router.get(
    "/",
    wrap(async (_req, res) => {
      res.json(await db(table).select("*").orderBy("id"));
    })
  );

  router.get(
    "/:id",
    wrap(async (req, res) => {
      const row = await db(table).where({ id: parseId(req.params.id) }).first();
      if (!row) throw new HttpError(404, "Not found");
      res.json(row);
    })
  );

  router.post(
    "/",
    wrap(async (req, res) => {
      const data = createSchema.parse(req.body);
      const [row] = await db(table).insert(data).returning("*");
      res.status(201).json(row);
    })
  );

  const update = wrap(async (req, res) => {
    const id = parseId(req.params.id);
    const data = updateSchema.parse(req.body);
    if (Object.keys(data).length === 0) throw new HttpError(400, "No fields to update");
    const [row] = await db(table)
      .where({ id })
      .update({ ...data, updated_at: db.fn.now() })
      .returning("*");
    if (!row) throw new HttpError(404, "Not found");
    res.json(row);
  });
  router.put("/:id", update);
  router.patch("/:id", update);

  router.delete(
    "/:id",
    wrap(async (req, res) => {
      const deleted = await db(table).where({ id: parseId(req.params.id) }).del();
      if (!deleted) throw new HttpError(404, "Not found");
      res.status(204).send();
    })
  );

  return router;
}

export { z };
