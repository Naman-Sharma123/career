import { neon } from '@neondatabase/serverless';
import fs from 'fs';
import path from 'path';

// Read .env file directly
const envPath = path.join(process.cwd(), '.env');
let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('DATABASE_URL=')) {
      databaseUrl = trimmed.substring('DATABASE_URL='.length).trim();
      // Remove optional surrounding quotes
      if (
        (databaseUrl.startsWith('"') && databaseUrl.endsWith('"')) ||
        (databaseUrl.startsWith("'") && databaseUrl.endsWith("'"))
      ) {
        databaseUrl = databaseUrl.slice(1, -1);
      }
    }
  }
}

async function runNeonSetup() {
  console.log('====================================================');
  console.log('  NEON POSTGRESQL DATABASE SETUP FOR CAREER APP   ');
  console.log('====================================================');

  if (!databaseUrl || databaseUrl.trim() === '') {
    console.error('\n❌ ERROR: DATABASE_URL is not set in your .env file!');
    console.log('\n👉 Instructions to connect your Neon Database:');
    console.log('1. Go to your Neon Dashboard: https://console.neon.tech');
    console.log('2. Select your Project and copy the "Connection String" (Pooled or Direct)');
    console.log('   It looks like: postgresql://username:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require');
    console.log('3. Open your .env file and paste it into DATABASE_URL:');
    console.log('   DATABASE_URL="postgresql://username:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require"');
    console.log('4. Run this script again: node scripts/setup-neon.mjs\n');
    process.exit(1);
  }

  try {
    console.log('\nConnecting to Neon PostgreSQL server...');
    const sql = neon(databaseUrl);

    // 1. Test ping
    const pingResult = await sql`SELECT NOW() as current_time, current_database() as db_name, version() as pg_version`;
    console.log(' Connected to Neon DB successfully!');
    console.log(` Database: ${pingResult[0].db_name}`);
    console.log(` Server Time: ${pingResult[0].current_time}`);

    // 2. Read schema.sql
    const schemaPath = path.join(process.cwd(), 'scripts', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      console.error('❌ scripts/schema.sql file not found!');
      process.exit(1);
    }

    console.log('\nExecuting schema migrations (creating tables)...');
    
    // Execute tables
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        mobile VARCHAR(20) DEFAULT '',
        password_hash VARCHAR(255) NOT NULL,
        saved_job_ids TEXT DEFAULT '[]',
        is_active BOOLEAN DEFAULT TRUE,
        role VARCHAR(32) DEFAULT 'candidate',
        failed_login_attempts INT DEFAULT 0,
        lockout_until TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`;
    console.log(' Users table created/verified.');

    await sql`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        token_hash VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        is_revoked BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id);`;
    console.log(' Refresh tokens table created/verified.');

    await sql`
      CREATE TABLE IF NOT EXISTS login_audit_logs (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NULL,
        email_attempted VARCHAR(255) NOT NULL,
        ip_address VARCHAR(45) NOT NULL,
        user_agent TEXT NULL,
        status VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_audit_email_status ON login_audit_logs(email_attempted, status, created_at);`;
    console.log(' Login audit logs table created/verified.');

    // 3. Count existing users
    const userCount = await sql`SELECT COUNT(*) as count FROM users`;
    console.log(`\n🎉 Neon Database is completely ready! Current users in database: ${userCount[0].count}`);
    console.log('====================================================\n');
  } catch (err) {
    console.error('\n❌ Neon Database Connection Failed:', err.message || err);
    console.log('\nPlease check that your connection string in .env is correct and includes sslmode=require.');
    process.exit(1);
  }
}

runNeonSetup();
