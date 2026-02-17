import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.js';

const router = Router();

const createAdminSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

// Dashboard stats
router.get('/dashboard', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');

    const [
      totalQuestionnaires,
      questionnairesByStatus,
      totalLeads,
      leadsByStatus,
      totalAdvisors,
      activeAdvisors,
      recentLeads,
      billingSummary,
    ] = await Promise.all([
      prisma.questionnaire.count(),
      prisma.questionnaire.groupBy({
        by: ['status'],
        _count: true,
      }),
      prisma.lead.count(),
      prisma.lead.groupBy({
        by: ['status'],
        _count: true,
      }),
      prisma.advisor.count(),
      prisma.advisor.count({ where: { active: true } }),
      prisma.lead.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          questionnaire: {
            include: {
              user: { select: { name: true, email: true } },
            },
          },
          advisor: { select: { name: true } },
        },
      }),
      prisma.lead.aggregate({
        where: { billable: true },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    return res.json({
      questionnaires: {
        total: totalQuestionnaires,
        byStatus: questionnairesByStatus.reduce((acc, q) => ({ ...acc, [q.status]: q._count }), {}),
      },
      leads: {
        total: totalLeads,
        byStatus: leadsByStatus.reduce((acc, l) => ({ ...acc, [l.status]: l._count }), {}),
      },
      advisors: {
        total: totalAdvisors,
        active: activeAdvisors,
      },
      billing: {
        totalBillable: billingSummary._sum.amount || 0,
        billableLeads: billingSummary._count,
      },
      recentLeads,
    });
  } catch (error) {
    next(error);
  }
});

// Create admin (first admin only or existing admin)
router.post('/create', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createAdminSchema.parse(req.body);
    const prisma: PrismaClient = req.app.get('prisma');

    // Check if any admin exists
    const adminCount = await prisma.admin.count();

    // If admins exist, require authentication
    if (adminCount > 0) {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return next(new AppError('Not authorized', 401));
      }
      // Call authenticate middleware manually for this case
      return authenticate(req, res, async () => {
        if (req.user?.role !== 'ADMIN') {
          return next(new AppError('Not authorized', 403));
        }
        await createAdmin();
      });
    }

    await createAdmin();

    async function createAdmin() {
      const existing = await prisma.admin.findUnique({ where: { email: data.email } });
      if (existing) {
        return next(new AppError('Email already registered', 400));
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const admin = await prisma.admin.create({
        data: {
          ...data,
          password: hashedPassword,
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });

      return res.status(201).json(admin);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid input data', 400));
    }
    next(error);
  }
});

// Get all admins (admin only)
router.get('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const admins = await prisma.admin.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });
    return res.json(admins);
  } catch (error) {
    next(error);
  }
});

export default router;
