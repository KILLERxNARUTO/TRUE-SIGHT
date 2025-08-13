import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { ok } from '../utils/apiResponse';
import { z } from 'zod';

export async function getPublicProfile(req: Request, res: Response) {
  const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      role: true,
      profilePictureUrl: true,
      profile: true,
      reviewsReceived: { select: { rating: true } },
      skills: { select: { skill: { select: { name: true } } } },
    },
  });
  return res.json(ok(user));
}

export async function updateMyProfile(req: Request, res: Response) {
  const userId = (req as any).user.id as string;
  const schema = z.object({
    bio: z.string().optional(),
    headline: z.string().optional(),
    timezone: z.string().optional(),
    hourlyRateCents: z.number().int().positive().optional(),
    currency: z.string().max(10).optional(),
  });
  const body = schema.parse(req.body);
  const profile = await prisma.userProfile.upsert({
    where: { userId },
    update: { ...body },
    create: { userId, ...body },
  });
  return res.json(ok(profile));
}