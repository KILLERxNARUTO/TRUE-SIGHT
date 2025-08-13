import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env';

export function generateAccessToken(userId: string, role: 'ADMIN' | 'MENTOR' | 'MENTEE') {
  return jwt.sign(
    { sub: userId, role, tokenType: 'access' },
    env.JWT_ACCESS_SECRET as unknown as jwt.Secret,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as unknown as number },
  );
}

export function generateRefreshToken(userId: string, role: 'ADMIN' | 'MENTOR' | 'MENTEE') {
  return jwt.sign(
    { sub: userId, role, tokenType: 'refresh' },
    env.JWT_REFRESH_SECRET as unknown as jwt.Secret,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as unknown as number },
  );
}

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}