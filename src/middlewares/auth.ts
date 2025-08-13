import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { forbidden, unauthorized } from '../utils/apiResponse';

export type JwtPayload = {
  sub: string;
  role: 'ADMIN' | 'MENTOR' | 'MENTEE';
  tokenType: 'access' | 'refresh';
};

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json(unauthorized('Missing bearer token'));
  }
  const token = header.slice('Bearer '.length);
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    if (payload.tokenType !== 'access') throw new Error('Invalid token type');
    (req as any).user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    return res.status(401).json(unauthorized('Invalid or expired token'));
  }
}

export function authorize(roles: Array<'ADMIN' | 'MENTOR' | 'MENTEE'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as { id: string; role: 'ADMIN' | 'MENTOR' | 'MENTEE' };
    if (!user) return res.status(401).json(unauthorized());
    if (!roles.includes(user.role)) return res.status(403).json(forbidden());
    next();
  };
}