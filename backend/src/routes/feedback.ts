import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.js';

const router = Router();

const createFeedbackSchema = z.object({
  leadId: z.string(),
  rating: z.number().int().min(1).max(5),
  notes: z.string().optional(),
});

// Create feedback (advisor only)
router.post('/', authenticate, requireRole('ADVISOR'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createFeedbackSchema.parse(req.body);
    const prisma: PrismaClient = req.app.get('prisma');

    // Verify lead belongs to advisor
    const lead = await prisma.lead.findUnique({
      where: { id: data.leadId },
    });

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    if (lead.advisorId !== req.user!.id) {
      return next(new AppError('Not authorized to provide feedback for this lead', 403));
    }

    // Check if feedback already exists
    const existingFeedback = await prisma.feedback.findUnique({
      where: { leadId: data.leadId },
    });

    if (existingFeedback) {
      return next(new AppError('Feedback already submitted for this lead', 400));
    }

    const feedback = await prisma.feedback.create({
      data: {
        leadId: data.leadId,
        advisorId: req.user!.id,
        rating: data.rating,
        notes: data.notes,
      },
    });

    // Mark lead as completed
    await prisma.lead.update({
      where: { id: data.leadId },
      data: { status: 'COMPLETED' },
    });

    return res.status(201).json(feedback);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid input data', 400));
    }
    next(error);
  }
});

// Get all feedback (admin only)
router.get('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const { advisorId, minRating, maxRating } = req.query;

    const where: Record<string, unknown> = {};
    if (advisorId) where.advisorId = advisorId;
    if (minRating || maxRating) {
      where.rating = {};
      if (minRating) (where.rating as Record<string, number>).gte = parseInt(minRating as string);
      if (maxRating) (where.rating as Record<string, number>).lte = parseInt(maxRating as string);
    }

    const feedbacks = await prisma.feedback.findMany({
      where,
      include: {
        advisor: { select: { name: true, email: true } },
        lead: {
          include: {
            questionnaire: {
              include: {
                user: { select: { name: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(feedbacks);
  } catch (error) {
    next(error);
  }
});

// Get feedback summary stats (admin only)
router.get('/stats', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');

    const [overall, byRating, byAdvisor] = await Promise.all([
      prisma.feedback.aggregate({
        _avg: { rating: true },
        _count: true,
      }),
      prisma.feedback.groupBy({
        by: ['rating'],
        _count: true,
      }),
      prisma.feedback.groupBy({
        by: ['advisorId'],
        _avg: { rating: true },
        _count: true,
      }),
    ]);

    // Get advisor names
    const advisorIds = byAdvisor.map(a => a.advisorId);
    const advisors = await prisma.advisor.findMany({
      where: { id: { in: advisorIds } },
      select: { id: true, name: true },
    });

    const advisorMap = new Map(advisors.map(a => [a.id, a.name]));

    return res.json({
      averageRating: overall._avg.rating || 0,
      totalFeedbacks: overall._count,
      ratingDistribution: byRating.reduce((acc, r) => ({ ...acc, [r.rating]: r._count }), {}),
      byAdvisor: byAdvisor.map(a => ({
        advisorId: a.advisorId,
        advisorName: advisorMap.get(a.advisorId) || 'Unknown',
        averageRating: a._avg.rating || 0,
        count: a._count,
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
