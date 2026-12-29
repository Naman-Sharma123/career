import fs from 'fs';
import path from 'path';
import { neon } from '@neondatabase/serverless';

export interface DbUser {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  passwordHash: string;
  savedJobIds: string[];
  role?: string;
  createdAt: string;
  updatedAt?: string;
  failedLoginAttempts?: number;
  lockoutUntil?: string | null;
}

export interface LoginAuditEntry {
  id?: string;
  userId?: string | null;
  emailAttempted: string;
  ipAddress: string;
  userAgent?: string;
  status: 'SUCCESS' | 'INVALID_CREDENTIALS' | 'LOCKED' | 'SUSPICIOUS' | 'REGISTER' | 'LOGOUT';
  createdAt?: string;
}

export interface JobApplyEventEntry {
  id?: string;
  userId?: string | null;
  isRegistered: boolean;
  applicantName?: string | null;
  applicantEmail?: string | null;
  applicantPhone?: string | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  jobId: string;
  jobTitle?: string | null;
  company?: string | null;
  atsProvider?: string | null;
  applyType: 'quick_apply' | 'external_site' | 'tailored';
  applyUrl?: string | null;
  resumeTitle?: string | null;
  coverNote?: string | null;
  sourcePage?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt?: string;
}

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const AUDIT_FILE = path.join(DATA_DIR, 'login_audit_logs.json');

// Memory cache for fallback local store
let usersCache: DbUser[] | null = null;
let tablesInitialized = false;

/**
 * Returns Neon SQL executor if DATABASE_URL or NEON_DATABASE_URL is configured
 */
function getNeonSql() {
  const connectionUrl = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  if (
    connectionUrl &&
    (connectionUrl.startsWith('postgres://') || connectionUrl.startsWith('postgresql://'))
  ) {
    try {
      return neon(connectionUrl);
    } catch (err) {
      console.warn('[DB] Failed to instantiate Neon SQL client:', err);
    }
  }
  return null;
}

/**
 * Ensures required tables and indexes exist in Neon DB automatically
 */
async function ensureNeonTablesExist(sql: any): Promise<void> {
  if (tablesInitialized) return;
  try {
    // 1. Users table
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

    // 2. Refresh tokens table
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

    // 3. Login audit logs table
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

    // 4. Job Apply & Click Tracking table (registered + guest quick applies + Apply on Site clicks)
    await sql`
      CREATE TABLE IF NOT EXISTS job_apply_events (
        id VARCHAR(80) PRIMARY KEY,
        user_id VARCHAR(64) NULL,
        is_registered BOOLEAN DEFAULT FALSE,
        applicant_name VARCHAR(150) NULL,
        applicant_email VARCHAR(255) NULL,
        applicant_phone VARCHAR(40) NULL,
        linkedin_url TEXT NULL,
        portfolio_url TEXT NULL,
        job_id VARCHAR(120) NOT NULL,
        job_title VARCHAR(300) NULL,
        company VARCHAR(200) NULL,
        ats_provider VARCHAR(100) NULL,
        apply_type VARCHAR(32) NOT NULL DEFAULT 'external_site',
        apply_url TEXT NULL,
        resume_title VARCHAR(200) NULL,
        cover_note TEXT NULL,
        source_page VARCHAR(120) NULL,
        ip_address VARCHAR(45) NULL,
        user_agent TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_apply_events_job ON job_apply_events(job_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_apply_events_user ON job_apply_events(user_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_apply_events_type ON job_apply_events(apply_type, created_at);`;

    // 5. ATS Resume Check tracking table (registered users only)
    await sql`
      CREATE TABLE IF NOT EXISTS ats_checks (
        id VARCHAR(80) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        target_title VARCHAR(300) NULL,
        overall_score INT NOT NULL DEFAULT 0,
        word_count INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_ats_checks_user ON ats_checks(user_id);`;

    tablesInitialized = true;
    console.log('[DB] Neon database tables verified & initialized successfully.');
  } catch (err) {
    console.error('[DB] Error auto-verifying Neon tables:', err);
  }
}

// Local JSON File Helpers
function loadLocalUsers(): DbUser[] {
  if (usersCache) return usersCache;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf-8');
      usersCache = JSON.parse(data);
      return usersCache || [];
    }
  } catch (err) {
    console.error('[DB] Error loading users from JSON file:', err);
  }
  return [];
}

function persistLocalUsers(users: DbUser[]): void {
  usersCache = users;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Error writing users to JSON file:', err);
  }
}

/**
 * Find user by email in Neon DB (case-insensitive) with fallback to local JSON
 */
export async function dbFindUserByEmail(email: string): Promise<DbUser | null> {
  const normalized = email.trim().toLowerCase();
  const sql = getNeonSql();

  if (sql) {
    try {
      await ensureNeonTablesExist(sql);
      const rows = await sql`
        SELECT 
          id, 
          name, 
          email, 
          mobile, 
          password_hash as "passwordHash", 
          saved_job_ids as "savedJobIds", 
          role, 
          is_active as "isActive",
          created_at as "createdAt", 
          updated_at as "updatedAt"
        FROM users
        WHERE LOWER(email) = ${normalized}
        LIMIT 1
      `;

      if (rows && rows.length > 0) {
        const r = rows[0];
        let savedJobIds: string[] = [];
        try {
          savedJobIds = typeof r.savedJobIds === 'string' ? JSON.parse(r.savedJobIds) : (r.savedJobIds || []);
        } catch {
          savedJobIds = [];
        }

        return {
          id: r.id,
          name: r.name,
          email: r.email,
          mobile: r.mobile || '',
          passwordHash: r.passwordHash,
          savedJobIds,
          role: r.role || 'candidate',
          createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
          updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : undefined,
        };
      }
      return null;
    } catch (err) {
      console.error('[DB] Neon query error in dbFindUserByEmail, falling back to local file:', err);
    }
  }

  // Fallback to local store
  const localUsers = loadLocalUsers();
  const found = localUsers.find((u) => u.email.toLowerCase() === normalized);
  return found || null;
}

/**
 * Find user by ID in Neon DB with fallback to local JSON
 */
export async function dbFindUserById(id: string): Promise<DbUser | null> {
  const sql = getNeonSql();

  if (sql) {
    try {
      await ensureNeonTablesExist(sql);
      const rows = await sql`
        SELECT 
          id, 
          name, 
          email, 
          mobile, 
          password_hash as "passwordHash", 
          saved_job_ids as "savedJobIds", 
          role, 
          is_active as "isActive",
          created_at as "createdAt", 
          updated_at as "updatedAt"
        FROM users
        WHERE id = ${id}
        LIMIT 1
      `;

      if (rows && rows.length > 0) {
        const r = rows[0];
        let savedJobIds: string[] = [];
        try {
          savedJobIds = typeof r.savedJobIds === 'string' ? JSON.parse(r.savedJobIds) : (r.savedJobIds || []);
        } catch {
          savedJobIds = [];
        }

        return {
          id: r.id,
          name: r.name,
          email: r.email,
          mobile: r.mobile || '',
          passwordHash: r.passwordHash,
          savedJobIds,
          role: r.role || 'candidate',
          createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
          updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : undefined,
        };
      }
      return null;
    } catch (err) {
      console.error('[DB] Neon query error in dbFindUserById, falling back to local file:', err);
    }
  }

  // Fallback to local store
  const localUsers = loadLocalUsers();
  const found = localUsers.find((u) => u.id === id);
  return found || null;
}

/**
 * Insert new user into Neon DB with fallback to local JSON
 */
export async function dbCreateUser(userData: {
  name: string;
  email: string;
  mobile?: string;
  passwordHash: string;
  role?: string;
}): Promise<DbUser> {
  const timestamp = new Date().toISOString();
  const newUser: DbUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: userData.name.trim(),
    email: userData.email.trim().toLowerCase(),
    mobile: userData.mobile?.trim() || '',
    passwordHash: userData.passwordHash,
    savedJobIds: [],
    role: userData.role || 'candidate',
    createdAt: timestamp,
    updatedAt: timestamp,
    failedLoginAttempts: 0,
    lockoutUntil: null,
  };

  const sql = getNeonSql();

  if (sql) {
    try {
      await ensureNeonTablesExist(sql);
      await sql`
        INSERT INTO users (
          id, 
          name, 
          email, 
          mobile, 
          password_hash, 
          saved_job_ids, 
          role, 
          created_at, 
          updated_at
        ) VALUES (
          ${newUser.id},
          ${newUser.name},
          ${newUser.email},
          ${newUser.mobile},
          ${newUser.passwordHash},
          ${JSON.stringify(newUser.savedJobIds)},
          ${newUser.role},
          ${newUser.createdAt},
          ${newUser.updatedAt}
        )
      `;
      console.log(`[DB] Successfully created user ${newUser.email} in Neon PostgreSQL database.`);
    } catch (err) {
      console.error('[DB] Neon insert error in dbCreateUser, writing to local fallback:', err);
    }
  }

  // Always keep local cache synchronized
  const localUsers = loadLocalUsers();
  localUsers.push(newUser);
  persistLocalUsers(localUsers);

  return newUser;
}

/**
 * Update saved job IDs for a user in Neon DB and local store
 */
export async function dbUpdateUserSavedJobs(userId: string, savedJobIds: string[]): Promise<boolean> {
  const sql = getNeonSql();

  if (sql) {
    try {
      await ensureNeonTablesExist(sql);
      await sql`
        UPDATE users
        SET saved_job_ids = ${JSON.stringify(savedJobIds)}, updated_at = NOW()
        WHERE id = ${userId}
      `;
    } catch (err) {
      console.error('[DB] Neon update error in dbUpdateUserSavedJobs:', err);
    }
  }

  const localUsers = loadLocalUsers();
  const idx = localUsers.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    localUsers[idx].savedJobIds = savedJobIds;
    localUsers[idx].updatedAt = new Date().toISOString();
    persistLocalUsers(localUsers);
  }
  return true;
}

/**
 * Record a login audit log entry into Neon DB and local audit file
 */
export async function dbRecordLoginAudit(entry: Omit<LoginAuditEntry, 'id' | 'createdAt'>): Promise<void> {
  const auditId = `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const timestamp = new Date().toISOString();
  const sql = getNeonSql();

  if (sql) {
    try {
      await ensureNeonTablesExist(sql);
      await sql`
        INSERT INTO login_audit_logs (
          id, 
          user_id, 
          email_attempted, 
          ip_address, 
          user_agent, 
          status, 
          created_at
        ) VALUES (
          ${auditId},
          ${entry.userId || null},
          ${entry.emailAttempted},
          ${entry.ipAddress},
          ${entry.userAgent || null},
          ${entry.status},
          ${timestamp}
        )
      `;
    } catch (err) {
      console.error('[DB] Neon audit insert error:', err);
    }
  }

  // Record to local audit file
  try {
    let logs: LoginAuditEntry[] = [];
    if (fs.existsSync(AUDIT_FILE)) {
      logs = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8'));
    }
    logs.push({
      id: auditId,
      ...entry,
      createdAt: timestamp,
    });
    if (logs.length > 1000) logs = logs.slice(-1000);
    fs.writeFileSync(AUDIT_FILE, JSON.stringify(logs, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Failed to record local audit log:', err);
  }
}

const APPLY_EVENTS_FILE = path.join(DATA_DIR, 'job_apply_events.json');

/**
 * Record any Quick Apply submission or Apply on Site click into Neon DB (+ local JSON fallback)
 */
export async function dbRecordApplyEvent(
  entry: Omit<JobApplyEventEntry, 'id' | 'createdAt'>
): Promise<JobApplyEventEntry> {
  const id = `aev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const timestamp = new Date().toISOString();
  const record: JobApplyEventEntry = { id, ...entry, createdAt: timestamp };
  const sql = getNeonSql();

  if (sql) {
    try {
      await ensureNeonTablesExist(sql);
      await sql`
        INSERT INTO job_apply_events (
          id, user_id, is_registered,
          applicant_name, applicant_email, applicant_phone, linkedin_url, portfolio_url,
          job_id, job_title, company, ats_provider, apply_type, apply_url,
          resume_title, cover_note, source_page, ip_address, user_agent, created_at
        ) VALUES (
          ${id},
          ${entry.userId || null},
          ${Boolean(entry.isRegistered)},
          ${entry.applicantName || null},
          ${entry.applicantEmail || null},
          ${entry.applicantPhone || null},
          ${entry.linkedinUrl || null},
          ${entry.portfolioUrl || null},
          ${entry.jobId},
          ${entry.jobTitle || null},
          ${entry.company || null},
          ${entry.atsProvider || null},
          ${entry.applyType},
          ${entry.applyUrl || null},
          ${entry.resumeTitle || null},
          ${entry.coverNote || null},
          ${entry.sourcePage || null},
          ${entry.ipAddress || null},
          ${entry.userAgent || null},
          ${timestamp}
        )
      `;
    } catch (err) {
      console.error('[DB] Neon apply event insert error:', err);
    }
  }

  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    let logs: JobApplyEventEntry[] = [];
    if (fs.existsSync(APPLY_EVENTS_FILE)) {
      logs = JSON.parse(fs.readFileSync(APPLY_EVENTS_FILE, 'utf-8'));
    }
    logs.unshift(record);
    if (logs.length > 2000) logs = logs.slice(0, 2000);
    fs.writeFileSync(APPLY_EVENTS_FILE, JSON.stringify(logs, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Failed to record local apply event:', err);
  }

  return record;
}

/**
 * Record an authenticated ATS resume check in Neon PostgreSQL
 */
export async function dbRecordAtsCheck(entry: {
  userId: string;
  userEmail: string;
  targetTitle?: string | null;
  overallScore: number;
  wordCount: number;
}): Promise<void> {
  const id = `ats_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const sql = getNeonSql();
  if (!sql) return;
  try {
    await ensureNeonTablesExist(sql);
    await sql`
      INSERT INTO ats_checks (id, user_id, user_email, target_title, overall_score, word_count, created_at)
      VALUES (
        ${id},
        ${entry.userId},
        ${entry.userEmail},
        ${entry.targetTitle ? String(entry.targetTitle).slice(0, 290) : null},
        ${Math.round(Number(entry.overallScore) || 0)},
        ${Math.round(Number(entry.wordCount) || 0)},
        NOW()
      )
    `;
  } catch (err) {
    console.error('[DB] Neon ats_checks insert error:', err);
  }
}

/**
 * Aggregate counts across Neon DB (no PII returned!) for registered users, logins, and applies
 */
export async function dbGetPlatformStats() {
  const sql = getNeonSql();
  if (!sql) {
    return { source: 'unavailable', message: 'DATABASE_URL not configured' };
  }
  await ensureNeonTablesExist(sql);

  const safeCount = async (fn: () => Promise<any>) => {
    try {
      const r = await fn();
      return Number(r?.[0]?.cnt ?? 0);
    } catch {
      return 0;
    }
  };

  const [
    totalJobs,
    registeredUsers,
    loginSuccess,
    loginFailed,
    registerEvents,
    logoutEvents,
    quickApplies,
    externalSiteClicks,
    tailoredClicks,
    registeredApplies,
    guestApplies,
    savedApplications,
    profiles,
    resumes,
    atsChecks,
    topCompaniesRows,
  ] = await Promise.all([
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM job_scrape`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM users`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM login_audit_logs WHERE status = 'SUCCESS'`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM login_audit_logs WHERE status = 'INVALID_CREDENTIALS'`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM login_audit_logs WHERE status = 'REGISTER'`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM login_audit_logs WHERE status = 'LOGOUT'`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM job_apply_events WHERE apply_type = 'quick_apply'`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM job_apply_events WHERE apply_type = 'external_site'`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM job_apply_events WHERE apply_type = 'tailored'`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM job_apply_events WHERE is_registered = TRUE`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM job_apply_events WHERE is_registered = FALSE`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM job_applications`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM user_profiles`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM user_resumes`),
    safeCount(() => sql`SELECT COUNT(*)::int AS cnt FROM ats_checks`),
    sql`
      SELECT COALESCE(NULLIF(company, ''), 'Unknown') AS company, COUNT(*)::int AS cnt
      FROM job_apply_events
      GROUP BY 1
      ORDER BY cnt DESC
      LIMIT 10
    `.catch(() => []),
  ]);

  return {
    source: 'neon',
    totalJobs,
    auth: {
      registeredUsers,
      registerEvents,
      loginSuccess,
      loginFailed,
      logoutEvents,
    },
    applications: {
      quickApplies,
      externalSiteClicks,
      tailoredClicks,
      totalEvents: quickApplies + externalSiteClicks + tailoredClicks,
      registeredEvents: registeredApplies,
      guestEvents: guestApplies,
      savedApplicationsTableCount: savedApplications,
    },
    candidates: {
      profiles,
      resumes,
      atsChecks,
    },
    topCompanies: Array.isArray(topCompaniesRows) ? topCompaniesRows : [],
  };
}
