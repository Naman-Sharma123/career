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

    const nextProfile: UserProfile = {
      ...existing,
      ...body,
      userId: user.id,
      skills: Array.isArray(body.skills) ? body.skills : existing.skills,
      education: Array.isArray(body.education) ? body.education : existing.education,
      experience: Array.isArray(body.experience) ? body.experience : existing.experience,
      projects: Array.isArray(body.projects) ? body.projects : existing.projects,
      objective: body.objective ? { ...existing.objective, ...body.objective } : existing.objective,
      updatedAt: new Date().toISOString(),
    };

    const saved = await dbSaveUserProfile(nextProfile);
    return NextResponse.json({ success: true, profile: saved });
  } catch (err) {
    console.error('[PUT /api/profile]', err);
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 });
  }
}
