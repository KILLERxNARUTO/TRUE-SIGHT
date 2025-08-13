import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { createSessionPaymentIntent, verifyStripeSignature } from '../services/stripeService';
import { ok } from '../utils/apiResponse';

export async function createPaymentIntent(req: Request, res: Response) {
  const { sessionId } = z.object({ sessionId: z.string().min(1) }).parse(req.body);
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
  const mentor = await prisma.user.findUnique({ where: { id: session.mentorId }, include: { profile: true } });
  const amountCents = mentor?.profile?.hourlyRateCents ?? 0;
  const currency = mentor?.profile?.currency ?? 'usd';
  const { paymentIntentId, clientSecret } = await createSessionPaymentIntent(sessionId, amountCents, currency);
  await prisma.payment.upsert({
    where: { sessionId },
    create: { sessionId, amountCents, currency, status: 'REQUIRES_PAYMENT_METHOD' },
    update: { amountCents, currency },
  });
  return res.json(ok({ paymentIntentId, clientSecret }));
}

export async function stripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;
  const rawBody = Buffer.isBuffer(req.body) ? (req.body as Buffer) : Buffer.from(req.body as any);
  const event = verifyStripeSignature(rawBody, sig);
  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as any;
    const sessionId = pi.metadata?.sessionId as string;
    if (sessionId) {
      await prisma.payment.update({
        where: { sessionId },
        data: { status: 'SUCCEEDED', stripePaymentIntentId: pi.id },
      });
    }
  }
  return res.json({ received: true });
}