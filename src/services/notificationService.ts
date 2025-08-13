import { prisma } from '../config/prisma';

export async function notifyInApp(userId: string, type: string, title: string, body: string, data?: any) {
  return prisma.notification.create({ data: { userId, channel: 'IN_APP', type, title, body, data } });
}

export async function notifyEmail(_to: string, _subject: string, _text: string) {
  // TODO: integrate provider (SES/Sendgrid). For now, no-op in production and console in development.
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.log('[email] to=%s subject=%s', _to, _subject);
  }
}