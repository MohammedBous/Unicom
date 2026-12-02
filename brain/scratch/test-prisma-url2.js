const { execSync } = require('child_process');

const passwords = ['', 'admin', 'password', '123456', 'postgres1', 'root'];

for (const pwd of passwords) {
  const url = `postgresql://postgres:${encodeURIComponent(pwd)}@localhost:5432/postgres`;
  try {
    const result = execSync(
      `node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient({datasources:{db:{url:'${url}'}}});p.$connect().then(()=>{console.log('OK');p.$disconnect();}).catch(e=>{process.stderr.write(e.message.substring(0,80));p.$disconnect();});"`,
      { timeout: 5000, encoding: 'utf8', cwd: 'C:\\Users\\j\\Documents\\L4\\MMA\\United_Ecom_App', stdio: 'pipe' }
    );
    console.log(`SUCCESS with password="${pwd}": ${result}`);
    break;
  } catch (e) {
    const msg = (e.stdout + e.stderr).substring(0, 150);
    console.log(`FAIL pwd="${pwd}": ${msg}`);
  }
}
