import type {
  UserProfile,
  StoredResume,
  JobApplication,
  ApplicationStatus,
} from './career-types';
import { createEmptyProfile } from './career-types';

const LS_PROFILE_KEY = 'skye_career_profile_v1';
const LS_RESUMES_KEY = 'skye_career_resumes_v1';
const LS_APPS_KEY = 'skye_career_applications_v1';
const LS_FLAGS_KEY = 'skye_career_journey_flags_v1';

export interface JourneyFlags {
  visitedAts?: boolean;
  visitedDiscover?: boolean;
  visitedResume?: boolean;
}

function safeReadLS<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteLS(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota issues
  }
}

export function clearLocalCareerCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LS_PROFILE_KEY);
    window.localStorage.removeItem(LS_RESUMES_KEY);
    window.localStorage.removeItem(LS_APPS_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getJourneyFlags(): JourneyFlags {
  return safeReadLS<JourneyFlags>(LS_FLAGS_KEY, {});
}

export function setJourneyFlag(flag: keyof JourneyFlags, value = true): JourneyFlags {
  const current = getJourneyFlags();
  const next = { ...current, [flag]: value };
  safeWriteLS(LS_FLAGS_KEY, next);
  return next;
}

// ---------- Profile ----------
export async function loadProfile(
  isAuthenticated: boolean,
  seed?: { name?: string; email?: string; phone?: string }
): Promise<{ profile: UserProfile; synced: boolean }> {
  if (isAuthenticated) {
    try {
      const res = await fetch('/api/profile', { credentials: 'include', cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json?.profile) {
          safeWriteLS(LS_PROFILE_KEY, json.profile);
          return { profile: json.profile as UserProfile, synced: true };
        }
      }
    } catch {
      // fall through to local
    }
    const local = safeReadLS<UserProfile | null>(LS_PROFILE_KEY, null);
    if (local && local.userId !== 'guest') return { profile: local, synced: false };
    return { profile: createEmptyProfile('authenticated', seed), synced: false };
  }
  return { profile: createEmptyProfile('guest', seed), synced: false };
}

export async function saveProfile(
  profile: UserProfile,
  isAuthenticated: boolean
): Promise<{ profile: UserProfile; synced: boolean }> {
  const stamped: UserProfile = { ...profile, updatedAt: new Date().toISOString() };
  safeWriteLS(LS_PROFILE_KEY, stamped);
  if (isAuthenticated) {
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(stamped),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.profile) {
          safeWriteLS(LS_PROFILE_KEY, json.profile);
          return { profile: json.profile as UserProfile, synced: true };
        }
      }
    } catch {
      // keep local copy
    }
  }
  return { profile: stamped, synced: false };
}

// ---------- Resumes ----------
export async function loadResumes(
  isAuthenticated: boolean
): Promise<{ resumes: StoredResume[]; synced: boolean }> {
  if (isAuthenticated) {
    try {
      const res = await fetch('/api/resumes', { credentials: 'include', cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.resumes)) {
          safeWriteLS(LS_RESUMES_KEY, json.resumes);
          return { resumes: json.resumes as StoredResume[], synced: true };
        }
      }
    } catch {
      // fall through
    }
  }
  return { resumes: safeReadLS<StoredResume[]>(LS_RESUMES_KEY, []), synced: false };
}

export async function saveResume(
  resume: Omit<StoredResume, 'id' | 'userId' | 'createdAt' | 'updatedAt'> & { id?: string },
  isAuthenticated: boolean
): Promise<{ resume: StoredResume; synced: boolean }> {
  const now = new Date().toISOString();
  const localItem: StoredResume = {
    ...resume,
    id: resume.id || `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId: 'local',
    createdAt: now,
    updatedAt: now,
  };

  if (isAuthenticated) {
    try {
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(resume),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.resume) {
          const existing = safeReadLS<StoredResume[]>(LS_RESUMES_KEY, []).map((r) =>
            json.resume.isDefault ? { ...r, isDefault: false } : r
          );
          const idx = existing.findIndex((r) => r.id === json.resume.id);
          if (idx >= 0) existing[idx] = json.resume;
          else existing.unshift(json.resume);
          safeWriteLS(LS_RESUMES_KEY, existing);
          return { resume: json.resume as StoredResume, synced: true };
        }
      }
    } catch {
      // fall through
    }
  }

  let existing = safeReadLS<StoredResume[]>(LS_RESUMES_KEY, []);
  if (localItem.isDefault) existing = existing.map((r) => ({ ...r, isDefault: false }));
  const idx = existing.findIndex((r) => r.id === localItem.id);
  if (idx >= 0) existing[idx] = localItem;
  else existing.unshift(localItem);
  safeWriteLS(LS_RESUMES_KEY, existing);
  return { resume: localItem, synced: false };
}

export async function deleteResume(id: string, isAuthenticated: boolean): Promise<boolean> {
  if (isAuthenticated) {
    try {
      await fetch(`/api/resumes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch {
      // continue local cleanup
    }
  }
  const existing = safeReadLS<StoredResume[]>(LS_RESUMES_KEY, []);
  safeWriteLS(
    LS_RESUMES_KEY,
    existing.filter((r) => r.id !== id)
  );
  return true;
}

export async function setDefaultResume(id: string, isAuthenticated: boolean): Promise<boolean> {
  if (isAuthenticated) {
    try {
      await fetch(`/api/resumes/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isDefault: true }),
      });
    } catch {
      // continue local update
    }
  }
  const existing = safeReadLS<StoredResume[]>(LS_RESUMES_KEY, []);
  safeWriteLS(
    LS_RESUMES_KEY,
    existing.map((r) => ({ ...r, isDefault: r.id === id }))
  );
  return true;
}

// ---------- Applications ----------
export async function loadApplications(
  isAuthenticated: boolean
): Promise<{ applications: JobApplication[]; synced: boolean }> {
  if (isAuthenticated) {
    try {
      const res = await fetch('/api/applications', { credentials: 'include', cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.applications)) {
          safeWriteLS(LS_APPS_KEY, json.applications);
          return { applications: json.applications as JobApplication[], synced: true };
        }
      }
    } catch {
      // fall through
    }
  }
  return { applications: safeReadLS<JobApplication[]>(LS_APPS_KEY, []), synced: false };
}

export async function submitApplication(
  payload: Omit<JobApplication, 'id' | 'userId' | 'appliedAt' | 'updatedAt'>,
  isAuthenticated: boolean
): Promise<{ application: JobApplication; synced: boolean }> {
  const now = new Date().toISOString();
  const localApp: JobApplication = {
    ...payload,
    id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId: 'local',
    appliedAt: now,
    updatedAt: now,
  };

  if (isAuthenticated) {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.application) {
          const existing = safeReadLS<JobApplication[]>(LS_APPS_KEY, []).filter(
            (a) => a.jobId !== json.application.jobId
          );
          existing.unshift(json.application);
          safeWriteLS(LS_APPS_KEY, existing);
          return { application: json.application as JobApplication, synced: true };
        }
      }
    } catch {
      // fall through
    }
  }

  const existing = safeReadLS<JobApplication[]>(LS_APPS_KEY, []).filter(
    (a) => a.jobId !== localApp.jobId
  );
  existing.unshift(localApp);
  safeWriteLS(LS_APPS_KEY, existing);
  return { application: localApp, synced: false };
}

export async function updateApplicationStatus(
  id: string,
  patch: { status?: ApplicationStatus; coverNote?: string },
  isAuthenticated: boolean
): Promise<boolean> {
  if (isAuthenticated) {
    try {
      await fetch(`/api/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(patch),
      });
    } catch {
      // continue local update
    }
  }
  const existing = safeReadLS<JobApplication[]>(LS_APPS_KEY, []);
  safeWriteLS(
    LS_APPS_KEY,
    existing.map((a) =>
      a.id === id ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a
    )
  );
  return true;
}

export async function deleteApplication(id: string, isAuthenticated: boolean): Promise<boolean> {
  if (isAuthenticated) {
    try {
      await fetch(`/api/applications/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch {
      // continue local update
    }
  }
  const existing = safeReadLS<JobApplication[]>(LS_APPS_KEY, []);
  safeWriteLS(
    LS_APPS_KEY,
    existing.filter((a) => a.id !== id)
  );
  return true;
}

// ---------- Track Quick Apply & External Careers Site Clicks to DB ----------
export interface TrackApplyPayload {
  jobId: string;
  jobTitle?: string;
  company?: string;
  location?: string;
  salary?: string;
  workMode?: string;
  sourceUrl?: string;
  applyUrl?: string;
  atsProvider?: string;
  resumeId?: string;
  resumeTitle?: string;
  coverNote?: string;
  matchScore?: number;
  applyType: 'quick_apply' | 'external_site' | 'tailored';
  applicantName?: string;
  applicantEmail?: string;
  applicantPhone?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  sourcePage?: string;
}

export async function trackJobApplyClick(
  payload: TrackApplyPayload
): Promise<{ ok: boolean; isRegistered?: boolean; error?: string; application?: JobApplication | null }> {
  try {
    const res = await fetch('/api/jobs/track-apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: json?.error || 'Request failed' };
    }
    if (json?.application) {
      const existing = safeReadLS<JobApplication[]>(LS_APPS_KEY, []).filter(
        (a) => a.jobId !== json.application.jobId
      );
      existing.unshift(json.application);
      safeWriteLS(LS_APPS_KEY, existing);
    }
    return {
      ok: true,
      isRegistered: Boolean(json?.isRegistered),
      application: json?.application || null,
    };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network error' };
  }
}
