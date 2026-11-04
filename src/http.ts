import { NextFunction, Request, RequestHandler, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Wraps async handlers so thrown errors reach the error middleware. */
export const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res).catch(next);
  };

export const parseId = (value: unknown): number => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Invalid id");
  return id;
};

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation error",
      details: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });

  // PostgreSQL error codes
  const pg = err as { code?: string; detail?: string };
  if (pg.code === "23505") return res.status(409).json({ error: "Duplicate value", detail: pg.detail });
  if (pg.code === "23503")
    return res.status(409).json({ error: "Foreign key violation (referenced or missing record)", detail: pg.detail });

  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
}
