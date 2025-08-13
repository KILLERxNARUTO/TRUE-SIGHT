import { prisma } from '../config/prisma';
import { sessionRepository } from '../repositories/sessionRepository';
import { notifyInApp } from './notificationService';
import { SessionStatus } from '../../generated/prisma';

export const sessionService = {
  async requestBooking(menteeId: string, mentorId: string, scheduledStart: Date, scheduledEnd: Date) {
    if (scheduledStart >= scheduledEnd) throw Object.assign(new Error('Invalid time range'), { status: 400 });

    const conflicts = await prisma.session.findFirst({
      where: {
        mentorId,
        status: { in: [SessionStatus.PENDING, SessionStatus.ACCEPTED] },
        OR: [
          { scheduledStart: { lte: scheduledStart }, scheduledEnd: { gt: scheduledStart } },
          { scheduledStart: { lt: scheduledEnd }, scheduledEnd: { gte: scheduledEnd } },
          { scheduledStart: { gte: scheduledStart }, scheduledEnd: { lte: scheduledEnd } },
        ],
      },
    });
    if (conflicts) throw Object.assign(new Error('Mentor not available'), { status: 400 });

    const session = await sessionRepository.create({ mentorId, menteeId, scheduledStart, scheduledEnd });
    await notifyInApp(mentorId, 'SESSION_REQUESTED', 'New booking request', 'A mentee requested a session', { sessionId: session.id });
    return session;
  },

  async accept(mentorId: string, sessionId: string) {
    const session = await sessionRepository.findById(sessionId);
    if (!session || session.mentorId !== mentorId) throw Object.assign(new Error('Not found'), { status: 404 });
    if (session.status !== SessionStatus.PENDING) throw Object.assign(new Error('Invalid status'), { status: 400 });
    const updated = await sessionRepository.updateStatus(sessionId, SessionStatus.ACCEPTED);
    await notifyInApp(session.menteeId, 'SESSION_ACCEPTED', 'Session accepted', 'Your session was accepted', { sessionId });
    return updated;
  },

  async reject(mentorId: string, sessionId: string, reason?: string) {
    const session = await sessionRepository.findById(sessionId);
    if (!session || session.mentorId !== mentorId) throw Object.assign(new Error('Not found'), { status: 404 });
    if (session.status !== SessionStatus.PENDING) throw Object.assign(new Error('Invalid status'), { status: 400 });
    const updated = await sessionRepository.update(sessionId, { status: SessionStatus.REJECTED, cancelReason: reason ?? null });
    await notifyInApp(session.menteeId, 'SESSION_REJECTED', 'Session rejected', reason ?? 'Your session was rejected', { sessionId });
    return updated;
  },

  async cancel(userId: string, sessionId: string, reason?: string) {
    const session = await sessionRepository.findById(sessionId);
    if (!session || (session.mentorId !== userId && session.menteeId !== userId))
      throw Object.assign(new Error('Not found'), { status: 404 });
    const cancellable = session.status === SessionStatus.PENDING || session.status === SessionStatus.ACCEPTED;
    if (!cancellable) throw Object.assign(new Error('Invalid status'), { status: 400 });
    const updated = await sessionRepository.update(sessionId, { status: SessionStatus.CANCELLED, cancelReason: reason ?? null });
    const target = session.mentorId === userId ? session.menteeId : session.mentorId;
    await notifyInApp(target, 'SESSION_CANCELLED', 'Session cancelled', reason ?? 'The session was cancelled', { sessionId });
    return updated;
  },

  async reschedule(requestorId: string, sessionId: string, start: Date, end: Date) {
    const session = await sessionRepository.findById(sessionId);
    if (!session || (session.mentorId !== requestorId && session.menteeId !== requestorId))
      throw Object.assign(new Error('Not found'), { status: 404 });
    const reschedulable = session.status === SessionStatus.PENDING || session.status === SessionStatus.ACCEPTED;
    if (!reschedulable) throw Object.assign(new Error('Invalid status'), { status: 400 });

    const conflicts = await prisma.session.findFirst({
      where: {
        mentorId: session.mentorId,
        id: { not: sessionId },
        status: { in: [SessionStatus.PENDING, SessionStatus.ACCEPTED] },
        AND: [{ scheduledStart: { lt: end } }, { scheduledEnd: { gt: start } }],
      },
    });
    if (conflicts) throw Object.assign(new Error('Mentor not available for new time'), { status: 400 });

    const updated = await sessionRepository.update(sessionId, {
      scheduledStart: start,
      scheduledEnd: end,
      status: SessionStatus.RESCHEDULED,
    });
    await notifyInApp(session.mentorId, 'SESSION_RESCHEDULED', 'Session rescheduled', 'A new time was proposed', { sessionId });
    await notifyInApp(session.menteeId, 'SESSION_RESCHEDULED', 'Session rescheduled', 'A new time was proposed', { sessionId });
    return updated;
  },
};