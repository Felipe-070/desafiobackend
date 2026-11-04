import { z } from "zod";
import { crudRouter } from "../crud";
import { db } from "../config/db";
import { HttpError, parseId, wrap } from "../http";

export const courseSchema = z.object({
  unique_code: z.string().min(1).max(50),
  title: z.string().min(1).max(200),
  description: z.string().nullable().optional(),
  user_id: z.number().int().positive(),
});

const router = crudRouter("courses", courseSchema);

// GET /courses/:id/modules
router.get(
  "/:id/modules",
  wrap(async (req, res) => {
    const id = parseId(req.params.id);
    const course = await db("courses").where({ id }).first();
    if (!course) throw new HttpError(404, "Not found");
    res.json(await db("modules").where({ course_id: id }).orderBy("id"));
  })
);

export default router;
