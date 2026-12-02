// Use prisma to test different DATABASE_URLs
const { execSync } = require('child_process');
const path = require('path');

const passwords = ['postgres', '', 'admin', 'password', '123456'];

for (const pwd of passwords) {
  const url = `postgresql://postgres:${pwd}@localhost:5432/postgres`;
  process.env.DATABASE_URL = url;
  
  try {
    // Use prisma's built-in db ping
    const result = execSync(
      `node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient({datasources:{db:{url:'${url}'}}});p.$connect().then(()=>{console.log('OK:${pwd}');p.$disconnect();}).catch(e=>{console.error('FAIL:${pwd}:'+e.message);p.$disconnect();});"`,
      { timeout: 5000, encoding: 'utf8', cwd: 'C:\\Users\\j\\Documents\\L4\\MMA\\United_Ecom_App' }
    );
    console.log(result);
    break;
  } catch (e) {
    console.log(`Error with ${pwd}:`, e.stdout || e.message);
  }
}
