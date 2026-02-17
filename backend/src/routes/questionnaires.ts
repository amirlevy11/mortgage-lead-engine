import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient, QuestionnaireStatus } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { calculateQualificationScore, getQualificationStatus } from '../services/qualification.js';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.js';

const router = Router();

const questionnaireSchema = z.object({
  currentSituation: z.object({
    ownRentStatus: z.string(),
    existingMortgage: z.boolean(),
    inquiryReason: z.string(),
  }),
  financialProfile: z.object({
    employmentType: z.string(),
    grossMonthlyIncome: z.string(),
    existingDebts: z.string(),
  }),
  propertyDetails: z.object({
    propertyType: z.string(),
    estimatedValue: z.string(),
    timeline: z.string(),
  }),
  contact: z.object({
    name: z.string().min(2),
    phone: z.string().min(9),
    email: z.string().email(),
    preferredTime: z.string(),
  }),
});

// Submit questionnaire (public)
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const answers = questionnaireSchema.parse(req.body);
    const prisma: PrismaClient = req.app.get('prisma');

    const score = calculateQualificationScore(answers);
    const status = getQualificationStatus(score);

    // Create or find user
    let user = await prisma.user.findUnique({
      where: { email: answers.contact.email },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: answers.contact.email,
          name: answers.contact.name,
          phone: answers.contact.phone,
        },
      });
    }

    const questionnaire = await prisma.questionnaire.create({
      data: {
        userId: user.id,
        answers: answers as object,
        score,
        status,
      },
    });

    // Auto-create lead for qualified questionnaires
    if (status === 'QUALIFIED' || status === 'PENDING') {
      await prisma.lead.create({
        data: {
          questionnaireId: questionnaire.id,
          status: 'PENDING',
        },
      });
    }

    return res.status(201).json({
      id: questionnaire.id,
      status: questionnaire.status,
      message: 'Questionnaire submitted successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid questionnaire data', 400));
    }
    next(error);
  }
});

// Get questionnaire by ID
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const questionnaire = await prisma.questionnaire.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: { name: true, email: true, phone: true },
        },
        lead: true,
      },
    });

    if (!questionnaire) {
      return next(new AppError('Questionnaire not found', 404));
    }

    return res.json(questionnaire);
  } catch (error) {
    next(error);
  }
});

// Get all questionnaires (admin only)
router.get('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const prisma: PrismaClient = req.app.get('prisma');
    const { status, page = '1', limit = '20' } = req.query;

    const where = status ? { status: status as QuestionnaireStatus } : {};
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [questionnaires, total] = await Promise.all([
      prisma.questionnaire.findMany({
        where,
        include: {
          user: { select: { name: true, email: true, phone: true } },
          lead: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.questionnaire.count({ where }),
    ]);

    return res.json({
      data: questionnaires,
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

export default router;
