import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const jwtOptions: SignOptions = {
  expiresIn: '7d',
};

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  phone: z.string().optional(),
});

// Admin/Advisor Login
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const prisma: PrismaClient = req.app.get('prisma');

    // Check admin first
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (admin) {
      const isValid = await bcrypt.compare(password, admin.password);
      if (isValid) {
        const token = jwt.sign(
          { id: admin.id, email: admin.email, role: 'ADMIN' },
          process.env.JWT_SECRET || 'secret',
          jwtOptions
        );
        return res.json({ token, user: { id: admin.id, email: admin.email, name: admin.name, role: 'ADMIN' } });
      }
    }

    // Check advisor
    const advisor = await prisma.advisor.findUnique({ where: { email } });
    if (advisor) {
      const isValid = await bcrypt.compare(password, advisor.password);
      if (isValid) {
        const token = jwt.sign(
          { id: advisor.id, email: advisor.email, role: 'ADVISOR' },
          process.env.JWT_SECRET || 'secret',
          jwtOptions
        );
        return res.json({ token, user: { id: advisor.id, email: advisor.email, name: advisor.name, role: 'ADVISOR' } });
      }
    }

    return next(new AppError('Invalid credentials', 401));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid input data', 400));
    }
    next(error);
  }
});

// User Registration (for questionnaire users)
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, name, phone } = registerSchema.parse(req.body);
    const prisma: PrismaClient = req.app.get('prisma');

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return next(new AppError('Email already registered', 400));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
      },
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'USER' },
      process.env.JWT_SECRET || 'secret',
      jwtOptions
    );

    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: 'USER' },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError('Invalid input data', 400));
    }
    next(error);
  }
});

export default router;
