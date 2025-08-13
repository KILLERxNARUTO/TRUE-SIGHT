import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { ok } from '../utils/apiResponse';

export async function listMyNotifications(req: Request, res: Response) {
  const userId = (req as any).user.id as string;
  const notifications = await prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  return res.json(ok(notifications));
}

export async function markAsRead(req: Request, res: Response) {
  const id = (req.params as any).id as string;
  const userId = (req as any).user.id as string;
  const updated = await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  if (updated.userId !== userId) return res.status(403).json({ success: false, message: 'Forbidden' });
  return res.json(ok(updated));
}