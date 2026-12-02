const { execSync } = require('child_process');

// Create database united_ecom_dev using the postgres superuser (empty password)
const url = `postgresql://postgres:@localhost:5432/postgres`;
try {
  const result = execSync(
    `node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient({datasources:{db:{url:'${url}'}}});p.$queryRawUnsafe('CREATE DATABASE united_ecom_dev').then(()=>{console.log('Database created!');p.$disconnect();}).catch(e=>{console.error('CREATE error:',e.message.substring(0,200));p.$disconnect();});"`,
    { timeout: 10000, encoding: 'utf8', cwd: 'C:\\Users\\j\\Documents\\L4\\MMA\\United_Ecom_App', stdio: 'pipe' }
  );
  console.log(result);
} catch (e) {
  console.log('Output:', (e.stdout + e.stderr).substring(0, 400));
}
