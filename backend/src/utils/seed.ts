import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.upsert({
    where: { email: 'admin@mortgage.co.il' },
    update: {},
    create: {
      email: 'admin@mortgage.co.il',
      password: adminPassword,
      name: 'מנהל מערכת',
    },
  });
  console.log('Created admin:', admin.email);

  // Create advisors
  const advisorPassword = await bcrypt.hash('advisor123', 10);

  const advisor1 = await prisma.advisor.upsert({
    where: { email: 'advisor1@mortgage.co.il' },
    update: {},
    create: {
      email: 'advisor1@mortgage.co.il',
      password: advisorPassword,
      name: 'יוסי כהן',
      phone: '050-1234567',
      experienceYears: 5,
      active: true,
    },
  });
  console.log('Created advisor:', advisor1.email);

  const advisor2 = await prisma.advisor.upsert({
    where: { email: 'advisor2@mortgage.co.il' },
    update: {},
    create: {
      email: 'advisor2@mortgage.co.il',
      password: advisorPassword,
      name: 'שרה לוי',
      phone: '050-7654321',
      experienceYears: 8,
      active: true,
    },
  });
  console.log('Created advisor:', advisor2.email);

  console.log('Seeding completed!');
  console.log('\nLogin credentials:');
  console.log('Admin: admin@mortgage.co.il / admin123');
  console.log('Advisor: advisor1@mortgage.co.il / advisor123');
  console.log('Advisor: advisor2@mortgage.co.il / advisor123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
