const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  try {
    const result = await p.$queryRawUnsafe('SELECT 1 as ok');
    console.log('DB OK:', JSON.stringify(result));
    
    // Check if users table exists
    const tables = await p.$queryRawUnsafe(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    console.log('Tables:', JSON.stringify(tables));
    
    // Try a simple user count
    const count = await p.user.count();
    console.log('User count:', count);
  } catch (e) {
    console.error('ERROR:', e.message);
    console.error('Code:', e.code);
  } finally {
    await p.$disconnect();
  }
}

main();
