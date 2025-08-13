import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { created, fail, ok, unauthorized } from '../utils/apiResponse';
import { generateAccessToken, generateRefreshToken, hashToken } from '../services/tokenService';
import dayjs from 'dayjs';
import { authService } from '../services/authService';

export async function register(req: Request, res: Response) {
  const { email, password, name, role } = req.body as {
    email: string;
    password: string;
    name: string;
    role: 'MENTOR' | 'MENTEE';
  };

  const { accessToken, refreshToken } = await authService.register(email, password, name, role);
  return res.status(201).json(created({ accessToken, refreshToken }));
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };
  const { accessToken, refreshToken } = await authService.login(email, password);
  return res.json(ok({ accessToken, refreshToken }));
}

export async function refresh(req: Request, res: Response) {
  const { refreshToken } = req.body as { refreshToken: string };
  if (!refreshToken) return res.status(400).json(fail('Missing refresh token'));

  const hashed = hashToken(refreshToken);
  const token = await prisma.refreshToken.findFirst({
    where: { tokenHash: hashed, revokedAt: null, expiresAt: { gt: new Date() } },
    include: { user: true },
  });
  if (!token || !token.user) return res.status(401).json(unauthorized('Invalid refresh token'));

  // rotate token
  await prisma.refreshToken.update({ where: { id: token.id }, data: { revokedAt: new Date() } });
  const newRefreshToken = generateRefreshToken(token.user.id, token.user.role);
  await prisma.refreshToken.create({
    data: {
      userId: token.user.id,
      tokenHash: hashToken(newRefreshToken),
      expiresAt: dayjs().add(7, 'day').toDate(),
    },
  });

  const accessToken = generateAccessToken(token.user.id, token.user.role);

  return res.json(ok({ accessToken, refreshToken: newRefreshToken }));
}

export async function me(req: Request, res: Response) {
  const userId = (req as any).user.id as string;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, profilePictureUrl: true },
  });
  return res.json(ok(user));
}