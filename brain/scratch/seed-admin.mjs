/**
 * seed-admin.mjs
 * Creates or updates mohabousnane@gmail.com as an ADMIN user.
 * Run once: node brain/scratch/seed-admin.mjs
 */

import { PrismaClient } from '@prisma/client';
import { hash } from '@node-rs/argon2';

const prisma = new PrismaClient();

const EMAIL    = 'mohabousnane@gmail.com';
const PASSWORD = '#Ud5Lp6Ge1';
const NAME     = 'Mohab Ousnane';

const ARGON2_OPTIONS = {
  algorithm: 2,       // Argon2id
  memoryCost: 19456,  // 19 MiB
  timeCost: 2,
  parallelism: 1,
};

async function main() {
  console.log(`\n🔧  Seeding admin user: ${EMAIL}\n`);

  const passwordHash = await hash(PASSWORD, ARGON2_OPTIONS);

  // Upsert the user
  const user = await prisma.user.upsert({
    where:  { email: EMAIL },
    update: { passwordHash, name: NAME, status: 'ACTIVE' },
    create: { email: EMAIL, passwordHash, name: NAME, status: 'ACTIVE' },
    select: { id: true, email: true, name: true, status: true },
  });

  console.log('✅  User upserted:', user);

  // Ensure ADMIN role exists for this user
  const role = await prisma.userRole.upsert({
    where:  { userId_role: { userId: user.id, role: 'ADMIN' } },
    update: {},
    create: { userId: user.id, role: 'ADMIN' },
  });

  console.log('✅  ADMIN role assigned:', role);

  // Also ensure CUSTOMER role so the user can browse normally
  await prisma.userRole.upsert({
    where:  { userId_role: { userId: user.id, role: 'CUSTOMER' } },
    update: {},
    create: { userId: user.id, role: 'CUSTOMER' },
  });

  console.log('✅  CUSTOMER role ensured');
  console.log(`\n🎉  Done! Sign in at /sign-in with:\n    Email:    ${EMAIL}\n    Password: ${PASSWORD}\n    Then go to /admin\n`);
}

main()
  .catch(e => { console.error('❌  Error:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
