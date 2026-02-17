import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.js';

const router = Router();

const createAdvisorSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  experienceYears: z.number().int().min(0).optional(),
});

const updateAdvisorSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  active: z.boolean().optional(),
  experienceYears: z.number().int().min(0).optional(),
});

// Get all advisors (admin only)
router.get('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const { active } = req.query;

    const where = active !== undefined ? { active: active === 'true' } : {};

    const advisors = await prisma.advisor.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        active: true,
        experienceYears: true,
        createdAt: true,
        _count: {
          select: { leads: true, feedbacks: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return res.json(advisors);
  } catch (error) {
    next(error);
  }
});

// Create advisor (admin only)
router.post('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createAdvisorSchema.parse(req.body);
    const prisma: PrismaClient = req.app.get('prisma');

    const existing = await prisma.advisor.findUnique({ where: { email: data.email } });
    if (existing) {
      return next(new AppError('Email already registered', 400));
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const advisor = await prisma.advisor.create({
      data: {
        ...data,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        active: true,
        experienceYears: true,
        createdAt: true,
      },
    });

    return res.status(201).json(advisor);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid input data', 400));
    }
    next(error);
  }
});

// Update advisor (admin only)
router.patch('/:id', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = updateAdvisorSchema.parse(req.body);
    const prisma: PrismaClient = req.app.get('prisma');

    const advisor = await prisma.advisor.update({
      where: { id: req.params.id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        active: true,
        experienceYears: true,
        createdAt: true,
      },
    });

    return res.json(advisor);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid input data', 400));
    }
    next(error);
  }
});

// Get advisor stats
router.get('/:id/stats', authenticate, requireRole('ADMIN', 'ADVISOR'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const advisorId = req.params.id;

    // Advisors can only see their own stats
    if (req.user!.role === 'ADVISOR' && req.user!.id !== advisorId) {
      return next(new AppError('Not authorized', 403));
    }

    const [leads, feedbacks] = await Promise.all([
      prisma.lead.groupBy({
        by: ['status'],
        where: { advisorId },
        _count: true,
      }),
      prisma.feedback.aggregate({
        where: { advisorId },
        _avg: { rating: true },
        _count: true,
      }),
    ]);

    const totalBillable = await prisma.lead.aggregate({
      where: { advisorId, billable: true },
      _sum: { amount: true },
      _count: true,
    });

    return res.json({
      leadsByStatus: leads.reduce((acc, l) => ({ ...acc, [l.status]: l._count }), {}),
      averageRating: feedbacks._avg.rating || 0,
      totalFeedbacks: feedbacks._count,
      totalBillable: totalBillable._sum.amount || 0,
      billableLeadsCount: totalBillable._count,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
