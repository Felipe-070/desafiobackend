import { z } from "zod";
import { crudRouter } from "../crud";
import { db } from "../config/db";
import { HttpError, parseId, wrap } from "../http";

export const contentSchema = z.object({
  module_id: z.number().int().positive(),
  title: z.string().min(1).max(200),
  content: z.string().min(1),
});

const router = crudRouter("contents", contentSchema);

// POST /contents/:id/views  { "user_id": 1 }  -> marks the content as watched by the user
router.post(
  "/:id/views",
  wrap(async (req, res) => {
    const content_id = parseId(req.params.id);
    const { user_id } = z.object({ user_id: z.number().int().positive() }).parse(req.body);
    if (!(await db("contents").where({ id: content_id }).first())) throw new HttpError(404, "Content not found");
    await db("content_views")
      .insert({ user_id, content_id })
      .onConflict(["user_id", "content_id"])
      .ignore();
    res.status(201).json({ user_id, content_id });
  })
);

// GET /contents/:id/viewers -> users who watched this content
router.get(
  "/:id/viewers",
  wrap(async (req, res) => {
    const content_id = parseId(req.params.id);
    res.json(
      await db("content_views as cv")
        .join("users as u", "u.id", "cv.user_id")
        .where("cv.content_id", content_id)
        .select("u.id", "u.name", "u.email", "cv.watched_at")
        .orderBy("cv.watched_at")
    );
  })
);

export default router;
