import { Request, Response } from 'express';
import { z } from 'zod';
import { sessionService } from '../services/sessionService';
import { ok, created } from '../utils/apiResponse';

export async function requestBooking(req: Request, res: Response) {
  const schema = z.object({
    mentorId: z.string().min(1),
    scheduledStart: z.string(),
    scheduledEnd: z.string(),
  });
  const body = schema.parse(req.body);
  const userId = (req as any).user.id as string;
  const s = await sessionService.requestBooking(
    userId,
    body.mentorId,
    new Date(body.scheduledStart),
    new Date(body.scheduledEnd),
  );
  return res.status(201).json(created(s));
}

export async function accept(req: Request, res: Response) {
  const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
  const userId = (req as any).user.id as string;
  const s = await sessionService.accept(userId, id);
  return res.json(ok(s));
}

export async function reject(req: Request, res: Response) {
  const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
  const { reason } = z.object({ reason: z.string().optional() }).parse(req.body);
  const userId = (req as any).user.id as string;
  const s = await sessionService.reject(userId, id, reason);
  return res.json(ok(s));
}

export async function cancel(req: Request, res: Response) {
  const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
  const { reason } = z.object({ reason: z.string().optional() }).parse(req.body);
  const userId = (req as any).user.id as string;
  const s = await sessionService.cancel(userId, id, reason);
  return res.json(ok(s));
}

export async function reschedule(req: Request, res: Response) {
  const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
  const { scheduledStart, scheduledEnd } = z.object({ scheduledStart: z.string(), scheduledEnd: z.string() }).parse(req.body);
  const userId = (req as any).user.id as string;
  const s = await sessionService.reschedule(userId, id, new Date(scheduledStart), new Date(scheduledEnd));
  return res.json(ok(s));
}