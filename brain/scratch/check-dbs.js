const { execSync } = require('child_process');

// Test with empty password - check if the database united_ecom_dev exists
const url = `postgresql://postgres:@localhost:5432/postgres`;
try {
  const result = execSync(
    `node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient({datasources:{db:{url:'${url}'}}});p.$queryRawUnsafe('SELECT datname FROM pg_database WHERE datname LIKE \\'united%\\'').then(r=>{console.log(JSON.stringify(r));p.$disconnect();}).catch(e=>{console.error(e.message.substring(0,200));p.$disconnect();});"`,
    { timeout: 8000, encoding: 'utf8', cwd: 'C:\\Users\\j\\Documents\\L4\\MMA\\United_Ecom_App', stdio: 'pipe' }
  );
  console.log('Databases:', result);
} catch (e) {
  console.log('Error:', (e.stdout + e.stderr).substring(0, 300));
}
