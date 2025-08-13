import Stripe from 'stripe';
import { env } from '../config/env';

export const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2025-07-30.basil' })
  : null;

export async function createSessionPaymentIntent(sessionId: string, amountCents: number, currency: string) {
  if (!stripe) throw new Error('Stripe not configured');
  const pi = await stripe.paymentIntents.create({
    amount: amountCents,
    currency,
    metadata: { sessionId },
    automatic_payment_methods: { enabled: true },
  });
  return { paymentIntentId: pi.id, clientSecret: pi.client_secret! };
}

export function verifyStripeSignature(rawBody: Buffer, signature: string) {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) throw new Error('Stripe webhook not configured');
  return stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
}