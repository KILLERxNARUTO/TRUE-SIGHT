import { prisma } from '../config/prisma';
import { SessionStatus } from '../../generated/prisma';

export const sessionRepository = {
  findById: (id: string) =>
    prisma.session.findUnique({ where: { id }, include: { mentor: true, mentee: true } }),
  listForMentor: (mentorId: string, skip = 0, take = 20) =>
    prisma.session.findMany({ where: { mentorId }, orderBy: { scheduledStart: 'desc' }, skip, take }),
  listForMentee: (menteeId: string, skip = 0, take = 20) =>
    prisma.session.findMany({ where: { menteeId }, orderBy: { scheduledStart: 'desc' }, skip, take }),
  create: (data: { mentorId: string; menteeId: string; scheduledStart: Date; scheduledEnd: Date }) =>
    prisma.session.create({ data: { ...data, status: SessionStatus.PENDING } }),
  updateStatus: (id: string, status: SessionStatus) =>
    prisma.session.update({ where: { id }, data: { status } }),
  update: (
    id: string,
    data: Partial<{
      scheduledStart: Date;
      scheduledEnd: Date;
      status: SessionStatus;
      meetingLink: string | null;
      cancelReason: string | null;
    }>,
  ) => prisma.session.update({ where: { id }, data }),
};