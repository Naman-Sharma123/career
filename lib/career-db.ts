import fs from 'fs';
import path from 'path';
import { neon } from '@neondatabase/serverless';
import type {
  UserProfile,
  StoredResume,
  JobApplication,
  ApplicationStatus,
} from './career-types';
import { createEmptyProfile } from './career-types';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const PROFILES_FILE = path.join(DATA_DIR, 'user_profiles.json');
const RESUMES_FILE = path.join(DATA_DIR, 'user_resumes.json');
const APPS_FILE = path.join(DATA_DIR, 'job_applications.json');

let careerTablesReady = false;

function getNeonSql() {
  const url = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  if (url && (url.startsWith('postgres://') || url.startsWith('postgresql://'))) {
    try {
      return neon(url);
    } catch (err) {
      console.warn('[CareerDB] Failed to init Neon client:', err);
    }
  }
  return null;
}

async function ensureCareerTables(sql: any): Promise<void> {
  if (careerTablesReady) return;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS user_profiles (
        user_id VARCHAR(64) PRIMARY KEY,
        profile_json JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS user_resumes (
        id VARCHAR(80) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        title VARCHAR(200) NOT NULL,
        mode VARCHAR(24) NOT NULL,
        is_default BOOLEAN DEFAULT FALSE,
        payload_json JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_user_resumes_user ON user_resumes(user_id);`;

    await sql`
      CREATE TABLE IF NOT EXISTS job_applications (
        id VARCHAR(80) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        job_id VARCHAR(120) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'applied',
        payload_json JSONB NOT NULL,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_job_apps_user ON job_applications(user_id);`;
    careerTablesReady = true;
  } catch (err) {
    console.error('[CareerDB] Failed to auto-create career tables:', err);
  }
}

function readJsonMap<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
    }
  } catch (err) {
    console.error(`[CareerDB] Failed reading ${filePath}:`, err);
  }
  return fallback;
}

function writeJsonFile(filePath: string, data: unknown): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`[CareerDB] Failed writing ${filePath}:`, err);
  }
}

// ============================================================================
// PROFILES
// ============================================================================
export async function dbGetUserProfile(
  userId: string,
  seed?: { name?: string; email?: string; phone?: string }
): Promise<UserProfile> {
  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      const rows = await sql`
        SELECT profile_json FROM user_profiles WHERE user_id = ${userId} LIMIT 1
      `;
      if (rows && rows.length > 0 && rows[0].profile_json) {
        const stored =
          typeof rows[0].profile_json === 'string'
            ? JSON.parse(rows[0].profile_json)
            : rows[0].profile_json;
        return { ...createEmptyProfile(userId, seed), ...stored, userId };
      }
    } catch (err) {
      console.error('[CareerDB] Neon error in dbGetUserProfile:', err);
    }
  }

  const map = readJsonMap<Record<string, UserProfile>>(PROFILES_FILE, {});
  if (map[userId]) {
    return { ...createEmptyProfile(userId, seed), ...map[userId], userId };
  }
  return createEmptyProfile(userId, seed);
}

export async function dbSaveUserProfile(profile: UserProfile): Promise<UserProfile> {
  const normalized: UserProfile = {
    ...profile,
    updatedAt: new Date().toISOString(),
  };

  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      await sql`
        INSERT INTO user_profiles (user_id, profile_json, updated_at)
        VALUES (${normalized.userId}, ${JSON.stringify(normalized)}::jsonb, NOW())
        ON CONFLICT (user_id)
        DO UPDATE SET profile_json = EXCLUDED.profile_json, updated_at = NOW()
      `;
    } catch (err) {
      console.error('[CareerDB] Neon error in dbSaveUserProfile:', err);
    }
  }

  const map = readJsonMap<Record<string, UserProfile>>(PROFILES_FILE, {});
  map[normalized.userId] = normalized;
  writeJsonFile(PROFILES_FILE, map);
  return normalized;
}

// ============================================================================
// RESUMES
// ============================================================================
export async function dbListUserResumes(userId: string): Promise<StoredResume[]> {
  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      const rows = await sql`
        SELECT payload_json FROM user_resumes
        WHERE user_id = ${userId}
        ORDER BY is_default DESC, updated_at DESC
      `;
      if (Array.isArray(rows)) {
        return rows.map((r: any) =>
          typeof r.payload_json === 'string' ? JSON.parse(r.payload_json) : r.payload_json
        );
      }
    } catch (err) {
      console.error('[CareerDB] Neon error in dbListUserResumes:', err);
    }
  }

  const all = readJsonMap<StoredResume[]>(RESUMES_FILE, []);
  return all
    .filter((r) => r.userId === userId)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.updatedAt.localeCompare(a.updatedAt));
}

export async function dbSaveResume(resume: StoredResume): Promise<StoredResume> {
  const now = new Date().toISOString();
  const normalized: StoredResume = {
    ...resume,
    createdAt: resume.createdAt || now,
    updatedAt: now,
  };

  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      if (normalized.isDefault) {
        await sql`UPDATE user_resumes SET is_default = FALSE WHERE user_id = ${normalized.userId}`;
      }
      await sql`
        INSERT INTO user_resumes (id, user_id, title, mode, is_default, payload_json, created_at, updated_at)
        VALUES (
          ${normalized.id},
          ${normalized.userId},
          ${normalized.title},
          ${normalized.mode},
          ${normalized.isDefault},
          ${JSON.stringify(normalized)}::jsonb,
          ${normalized.createdAt},
          ${normalized.updatedAt}
        )
        ON CONFLICT (id)
        DO UPDATE SET
          title = EXCLUDED.title,
          mode = EXCLUDED.mode,
          is_default = EXCLUDED.is_default,
          payload_json = EXCLUDED.payload_json,
          updated_at = NOW()
      `;
    } catch (err) {
      console.error('[CareerDB] Neon error in dbSaveResume:', err);
    }
  }

  let all = readJsonMap<StoredResume[]>(RESUMES_FILE, []);
  if (normalized.isDefault) {
    all = all.map((r) => (r.userId === normalized.userId ? { ...r, isDefault: false } : r));
  }
  const idx = all.findIndex((r) => r.id === normalized.id && r.userId === normalized.userId);
  if (idx >= 0) all[idx] = normalized;
  else all.unshift(normalized);
  writeJsonFile(RESUMES_FILE, all);
  return normalized;
}

export async function dbDeleteResume(userId: string, resumeId: string): Promise<boolean> {
  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      await sql`DELETE FROM user_resumes WHERE id = ${resumeId} AND user_id = ${userId}`;
    } catch (err) {
      console.error('[CareerDB] Neon error in dbDeleteResume:', err);
    }
  }

  const all = readJsonMap<StoredResume[]>(RESUMES_FILE, []);
  const next = all.filter((r) => !(r.id === resumeId && r.userId === userId));
  writeJsonFile(RESUMES_FILE, next);
  return next.length !== all.length;
}

export async function dbSetDefaultResume(userId: string, resumeId: string): Promise<boolean> {
  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      await sql`UPDATE user_resumes SET is_default = FALSE WHERE user_id = ${userId}`;
      const rows = await sql`
        SELECT payload_json FROM user_resumes WHERE id = ${resumeId} AND user_id = ${userId} LIMIT 1
      `;
      if (rows && rows.length > 0) {
        const parsed =
          typeof rows[0].payload_json === 'string'
            ? JSON.parse(rows[0].payload_json)
            : rows[0].payload_json;
        parsed.isDefault = true;
        parsed.updatedAt = new Date().toISOString();
        await sql`
          UPDATE user_resumes
          SET is_default = TRUE, payload_json = ${JSON.stringify(parsed)}::jsonb, updated_at = NOW()
          WHERE id = ${resumeId} AND user_id = ${userId}
        `;
      }
    } catch (err) {
      console.error('[CareerDB] Neon error in dbSetDefaultResume:', err);
    }
  }

  const all = readJsonMap<StoredResume[]>(RESUMES_FILE, []);
  let found = false;
  const next = all.map((r) => {
    if (r.userId !== userId) return r;
    if (r.id === resumeId) {
      found = true;
      return { ...r, isDefault: true, updatedAt: new Date().toISOString() };
    }
    return { ...r, isDefault: false };
  });
  writeJsonFile(RESUMES_FILE, next);
  return found;
}

// ============================================================================
// JOB APPLICATIONS
// ============================================================================
export async function dbListApplications(userId: string): Promise<JobApplication[]> {
  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      const rows = await sql`
        SELECT payload_json FROM job_applications
        WHERE user_id = ${userId}
        ORDER BY updated_at DESC
      `;
      if (Array.isArray(rows)) {
        return rows.map((r: any) =>
          typeof r.payload_json === 'string' ? JSON.parse(r.payload_json) : r.payload_json
        );
      }
    } catch (err) {
      console.error('[CareerDB] Neon error in dbListApplications:', err);
    }
  }

  const all = readJsonMap<JobApplication[]>(APPS_FILE, []);
  return all
    .filter((a) => a.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function dbSaveApplication(app: JobApplication): Promise<JobApplication> {
  const now = new Date().toISOString();
  const normalized: JobApplication = {
    ...app,
    appliedAt: app.appliedAt || now,
    updatedAt: now,
  };

  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      await sql`
        INSERT INTO job_applications (id, user_id, job_id, status, payload_json, applied_at, updated_at)
        VALUES (
          ${normalized.id},
          ${normalized.userId},
          ${normalized.jobId},
          ${normalized.status},
          ${JSON.stringify(normalized)}::jsonb,
          ${normalized.appliedAt},
          ${normalized.updatedAt}
        )
        ON CONFLICT (id)
        DO UPDATE SET
          status = EXCLUDED.status,
          payload_json = EXCLUDED.payload_json,
          updated_at = NOW()
      `;
    } catch (err) {
      console.error('[CareerDB] Neon error in dbSaveApplication:', err);
    }
  }

  const all = readJsonMap<JobApplication[]>(APPS_FILE, []);
  const idx = all.findIndex(
    (a) =>
      a.userId === normalized.userId &&
      (a.id === normalized.id || a.jobId === normalized.jobId)
  );
  if (idx >= 0) all[idx] = normalized;
  else all.unshift(normalized);
  writeJsonFile(APPS_FILE, all);
  return normalized;
}

export async function dbUpdateApplicationStatus(
  userId: string,
  appId: string,
  patch: { status?: ApplicationStatus; coverNote?: string }
): Promise<JobApplication | null> {
  const currentList = await dbListApplications(userId);
  const existing = currentList.find((a) => a.id === appId);
  if (!existing) return null;
  const updated: JobApplication = {
    ...existing,
    ...(patch.status ? { status: patch.status } : {}),
    ...(patch.coverNote !== undefined ? { coverNote: patch.coverNote } : {}),
    updatedAt: new Date().toISOString(),
  };
  return dbSaveApplication(updated);
}

export async function dbDeleteApplication(userId: string, appId: string): Promise<boolean> {
  const sql = getNeonSql();
  if (sql) {
    try {
      await ensureCareerTables(sql);
      await sql`DELETE FROM job_applications WHERE id = ${appId} AND user_id = ${userId}`;
    } catch (err) {
      console.error('[CareerDB] Neon error in dbDeleteApplication:', err);
    }
  }

  const all = readJsonMap<JobApplication[]>(APPS_FILE, []);
  const next = all.filter((a) => !(a.id === appId && a.userId === userId));
  writeJsonFile(APPS_FILE, next);
  return next.length !== all.length;
}
