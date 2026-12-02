const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const adminRoles = await prisma.userRole.findMany({
    where: { role: 'ADMIN' },
    include: { user: { select: { email: true, status: true } } },
  });
  console.log(JSON.stringify(adminRoles, null, 2));
}

main().catch(e => { console.error(e.message); process.exit(1); }).finally(() => prisma.$disconnect());
