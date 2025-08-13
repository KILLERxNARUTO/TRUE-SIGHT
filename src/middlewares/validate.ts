import { AnyZodObject, ZodEffects } from 'zod';
import { Request, Response, NextFunction } from 'express';

export function validate(schema: AnyZodObject | ZodEffects<AnyZodObject>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const data = {
      body: req.body,
      query: req.query,
      params: req.params,
    };
    const result = schema.safeParse(data);
    if (!result.success) {
      (next as any)(result.error);
    } else {
      req.body = result.data.body;
      req.query = result.data.query as any;
      req.params = result.data.params as any;
      next();
    }
  };
}