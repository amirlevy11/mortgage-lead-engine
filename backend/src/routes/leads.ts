import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.js';

const router = Router();

const updateLeadSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'SENT', 'CONTACTED', 'COMPLETED', 'REJECTED']).optional(),
  advisorId: z.string().optional(),
  conversationDate: z.string().datetime().optional(),
  billable: z.boolean().optional(),
  amount: z.number().optional(),
});

// Get all leads (admin only)
router.get('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const { status, advisorId, page = '1', limit = '20' } = req.query;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (advisorId) where.advisorId = advisorId;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        include: {
          questionnaire: {
            include: {
              user: { select: { name: true, email: true, phone: true } },
            },
          },
          advisor: { select: { name: true, email: true } },
          feedback: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.lead.count({ where }),
    ]);

    return res.json({
      data: leads,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get leads for advisor
router.get('/my-leads', authenticate, requireRole('ADVISOR'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const { status } = req.query;

    const where: Record<string, unknown> = { advisorId: req.user!.id };
    if (status) where.status = status;

    const leads = await prisma.lead.findMany({
      where,
      include: {
        questionnaire: {
          include: {
            user: { select: { name: true, email: true, phone: true } },
          },
        },
        feedback: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(leads);
  } catch (error) {
    next(error);
  }
});

// Get single lead
router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const lead = await prisma.lead.findUnique({
      where: { id: req.params.id },
      include: {
        questionnaire: {
          include: {
            user: { select: { name: true, email: true, phone: true } },
          },
        },
        advisor: { select: { name: true, email: true, phone: true } },
        feedback: true,
      },
    });

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    // Advisors can only see their own leads
    if (req.user!.role === 'ADVISOR' && lead.advisorId !== req.user!.id) {
      return next(new AppError('Not authorized', 403));
    }

    return res.json(lead);
  } catch (error) {
    next(error);
  }
});

// Update lead (admin or assigned advisor)
router.patch('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const data = updateLeadSchema.parse(req.body);

    const lead = await prisma.lead.findUnique({
      where: { id: req.params.id },
    });

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    // Advisors can only update their own leads with limited fields
    if (req.user!.role === 'ADVISOR') {
      if (lead.advisorId !== req.user!.id) {
        return next(new AppError('Not authorized', 403));
      }
      // Advisors can only change status to CONTACTED or COMPLETED
      if (data.status && !['CONTACTED', 'COMPLETED'].includes(data.status)) {
        return next(new AppError('Invalid status update', 400));
      }
    }

    const updateData: Record<string, unknown> = {};
    if (data.status) updateData.status = data.status;
    if (data.advisorId !== undefined) updateData.advisorId = data.advisorId;
    if (data.conversationDate) updateData.conversationDate = new Date(data.conversationDate);
    if (data.billable !== undefined) updateData.billable = data.billable;
    if (data.amount !== undefined) updateData.amount = data.amount;

    const updatedLead = await prisma.lead.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        questionnaire: {
          include: {
            user: { select: { name: true, email: true, phone: true } },
          },
        },
        advisor: { select: { name: true, email: true } },
      },
    });

    return res.json(updatedLead);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid input data', 400));
    }
    next(error);
  }
});

// Billing summary (admin only)
router.get('/billing/summary', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const { startDate, endDate } = req.query;

    const where: Record<string, unknown> = { billable: true };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) (where.createdAt as Record<string, Date>).gte = new Date(startDate as string);
      if (endDate) (where.createdAt as Record<string, Date>).lte = new Date(endDate as string);
    }

    const leads = await prisma.lead.findMany({
      where,
      include: {
        advisor: { select: { name: true } },
      },
    });

    const totalAmount = leads.reduce((sum, lead) => sum + lead.amount, 0);
    const byAdvisor = leads.reduce((acc, lead) => {
      const name = lead.advisor?.name || 'Unassigned';
      acc[name] = (acc[name] || 0) + lead.amount;
      return acc;
    }, {} as Record<string, number>);

    return res.json({
      totalLeads: leads.length,
      totalAmount,
      byAdvisor,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
