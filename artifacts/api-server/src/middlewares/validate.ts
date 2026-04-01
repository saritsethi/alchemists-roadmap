import type { Request, Response, NextFunction } from "express";
import type { ZodTypeAny, z } from "zod";

interface ValidateSchemas {
  params?: ZodTypeAny;
  body?: ZodTypeAny;
  query?: ZodTypeAny;
}

export interface ValidationError {
  error: string;
  issues?: z.ZodIssue[];
}

export function validate(schemas: ValidateSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        req.log.warn({ issues: result.error.issues }, "Invalid path params");
        res.status(400).json({
          error: "Invalid path parameters",
          issues: result.error.issues,
        } satisfies ValidationError);
        return;
      }
      req.params = result.data as Record<string, string>;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        req.log.warn({ issues: result.error.issues }, "Invalid query params");
        res.status(400).json({
          error: "Invalid query parameters",
          issues: result.error.issues,
        } satisfies ValidationError);
        return;
      }
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        req.log.warn({ issues: result.error.issues }, "Invalid request body");
        res.status(400).json({
          error: "Invalid request body",
          issues: result.error.issues,
        } satisfies ValidationError);
        return;
      }
      req.body = result.data;
    }

    next();
  };
}
