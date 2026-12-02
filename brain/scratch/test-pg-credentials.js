// Try passwords for postgres DB
const passwords = ['postgres', '', 'admin', 'password', '123456', 'postgres1', 'root', 'united', 'ecom'];
const { execSync } = require('child_process');

for (const pwd of passwords) {
  try {
    const env = { ...process.env, PGPASSWORD: pwd };
    const result = execSync(
      `"C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe" -U postgres -h localhost -c "SELECT current_user" -t`,
      { env, timeout: 4000, stdio: ['pipe', 'pipe', 'pipe'] }
    );
    console.log(`SUCCESS with password: "${pwd}"`);
    console.log(result.toString());
    break;
  } catch (e) {
    console.log(`FAIL pwd="${pwd}":`, e.stderr ? e.stderr.toString().trim() : e.message);
  }
}
