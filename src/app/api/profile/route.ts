import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { dbGetUserProfile, dbSaveUserProfile } from '@/lib/career-db';
import type { UserProfile } from '@/lib/career-types';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const profile = await dbGetUserProfile(user.id, {
      name: user.name,
      email: user.email,
      phone: user.mobile,
    });
    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error('[GET /api/profile]', err);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = (await req.json()) as Partial<UserProfile>;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid profile payload' }, { status: 400 });
    }

    const existing = await dbGetUserProfile(user.id, {
      name: user.name,
      email: user.email,
      phone: user.mobile,
    });

    // Safe non-destructive merge so partial updates (like avatar change or initial blank mount)
    // NEVER wipe or reset an already-saved user's profile fields!
    const pickStr = (incoming: unknown, prev: string | undefined) => {
      if (typeof incoming === 'string') {
        const trimmed = incoming.trim();
        return trimmed.length > 0 ? incoming : (prev || '');
      }
      return prev || '';
    };

    const nextProfile: UserProfile = {
      ...existing,
      userId: user.id,
      fullName: pickStr(body.fullName, existing.fullName),
      headline: pickStr(body.headline, existing.headline),
      email: pickStr(body.email, existing.email || user.email),
      phone: pickStr(body.phone, existing.phone || user.mobile),
      location: pickStr(body.location, existing.location),
      age: pickStr(body.age, existing.age),
      pronouns: pickStr(body.pronouns, existing.pronouns),
      avatarUrl: pickStr(body.avatarUrl, existing.avatarUrl),
      bio: pickStr(body.bio, existing.bio),
      linkedinUrl: pickStr(body.linkedinUrl, existing.linkedinUrl),
      githubUrl: pickStr(body.githubUrl, existing.githubUrl),
      portfolioUrl: pickStr(body.portfolioUrl, existing.portfolioUrl),
      skills: Array.isArray(body.skills) && (body.skills.length > 0 || (body as any).allowEmptySkills)
        ? body.skills
        : existing.skills,
      education: Array.isArray(body.education) && (body.education.length > 0 || (body as any).allowEmptyEducation)
        ? body.education
        : existing.education,
      experience: Array.isArray(body.experience) && (body.experience.length > 0 || (body as any).allowEmptyExperience)
        ? body.experience
        : existing.experience,
      projects: Array.isArray(body.projects) && (body.projects.length > 0 || (body as any).allowEmptyProjects)
        ? body.projects
        : existing.projects,
      objective: body.objective
        ? {
            ...existing.objective,
            ...body.objective,
            targetRole: pickStr(body.objective.targetRole, existing.objective?.targetRole),
            expectedSalary: pickStr(body.objective.expectedSalary, existing.objective?.expectedSalary),
            noticePeriod: pickStr(body.objective.noticePeriod, existing.objective?.noticePeriod),
            preferredLocations:
              Array.isArray(body.objective.preferredLocations) && body.objective.preferredLocations.length > 0
                ? body.objective.preferredLocations
                : existing.objective?.preferredLocations || [],
          }
        : existing.objective,
      defaultResumeId: pickStr(body.defaultResumeId, existing.defaultResumeId),
      updatedAt: new Date().toISOString(),
    };

    const saved = await dbSaveUserProfile(nextProfile);
    return NextResponse.json({ success: true, profile: saved });
  } catch (err) {
    console.error('[PUT /api/profile]', err);
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 });
  }
}
