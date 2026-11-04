import { z } from "zod";
import { crudRouter } from "../crud";
import { db } from "../config/db";
import { HttpError, parseId, wrap } from "../http";

export const moduleSchema = z.object({
  course_id: z.number().int().positive(),
  title: z.string().min(1).max(200),
  description: z.string().nullable().optional(),
  user_id: z.number().int().positive(),
});

const router = crudRouter("modules", moduleSchema);

// GET /modules/:id/contents
router.get(
  "/:id/contents",
  wrap(async (req, res) => {
    const id = parseId(req.params.id);
    const mod = await db("modules").where({ id }).first();
    if (!mod) throw new HttpError(404, "Not found");
    res.json(await db("contents").where({ module_id: id }).orderBy("id"));
  })
);

export default router;
