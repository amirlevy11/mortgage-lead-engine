import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

async function createAdmin() {
  const prisma = new PrismaClient();
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.admin.upsert({
    where: { email: 'admin@mortgage.com' },
    update: {},
    create: {
      email: 'admin@mortgage.com',
      password: hashedPassword,
      name: 'Admin User'
    }
  });

  console.log('Admin created:', admin.email);
  await prisma.$disconnect();
}

createAdmin();
