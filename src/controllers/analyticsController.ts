import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { ok } from '../utils/apiResponse';

export async function mentorAnalytics(req: Request, res: Response) {
  const userId = (req as any).user.id as string;
  const earnings = await prisma.payment.aggregate({ _sum: { amountCents: true }, where: { status: 'SUCCEEDED', session: { mentorId: userId } } });
  const sessionCount = await prisma.session.count({ where: { mentorId: userId } });
  const reviews = await prisma.review.findMany({ where: { mentorId: userId } });
  const avgRating = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  return res.json(ok({ totalEarningsCents: earnings._sum.amountCents ?? 0, sessionCount, avgRating }));
}

export async function menteeAnalytics(req: Request, res: Response) {
  const userId = (req as any).user.id as string;
  const sessions = await prisma.session.findMany({ where: { menteeId: userId } });
  const hours = sessions.reduce((a, s) => a + (s.scheduledEnd.getTime() - s.scheduledStart.getTime()) / (1000 * 60 * 60), 0);
  const mentorIds = Array.from(new Set(sessions.map((s) => s.mentorId)));
  return res.json(ok({ totalHours: hours, mentorsCount: mentorIds.length }));
}