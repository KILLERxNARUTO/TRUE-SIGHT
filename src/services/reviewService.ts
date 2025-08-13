import { prisma } from '../config/prisma';
import { analyzeSentiment } from './aiService';

export const reviewService = {
  async createReview(sessionId: string, menteeId: string, rating: number, comment?: string) {
    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session || session.menteeId !== menteeId) throw Object.assign(new Error('Not found'), { status: 404 });
    if (!['ACCEPTED', 'COMPLETED', 'RESCHEDULED'].includes(session.status))
      throw Object.assign(new Error('Cannot review yet'), { status: 400 });

    const review = await prisma.review.create({
      data: {
        sessionId,
        mentorId: session.mentorId,
        menteeId,
        rating,
        comment: comment ?? null,
      },
    });

    if (comment) {
      const analysis = await analyzeSentiment(comment);
      if (analysis) {
        await prisma.review.update({
          where: { id: review.id },
          data: {
            sentimentLabel: analysis.label.toUpperCase() as any,
            sentimentScore: analysis.score,
          },
        });
        await prisma.sentimentAnalysis.create({
          data: {
            label: analysis.label.toUpperCase() as any,
            score: analysis.score,
            targetType: 'REVIEW',
            targetId: review.id,
            textSnippet: comment.slice(0, 200),
          },
        });
      }
    }

    return review;
  },

  async respond(reviewId: string, mentorId: string, response: string) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review || review.mentorId !== mentorId) throw Object.assign(new Error('Not found'), { status: 404 });
    return prisma.review.update({ where: { id: reviewId }, data: { mentorResponse: response } });
  },
};