import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { dbListApplications, dbSaveApplication } from '@/lib/career-db';
import type { JobApplication } from '@/lib/career-types';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const applications = await dbListApplications(user.id);
    return NextResponse.json({ success: true, applications });
  } catch (err) {
    console.error('[GET /api/applications]', err);
    return NextResponse.json({ error: 'Failed to load applications' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    if (!body?.jobId || !body?.jobTitle) {
      return NextResponse.json({ error: 'jobId and jobTitle are required' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const application: JobApplication = {
      id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      userId: user.id,
      jobId: String(body.jobId),
      jobTitle: String(body.jobTitle),
      company: String(body.company || 'Company'),
      location: String(body.location || 'Remote'),
      salary: body.salary || undefined,
      workMode: body.workMode || undefined,
      sourceUrl: body.sourceUrl || undefined,
      applyUrl: body.applyUrl || undefined,
      atsProvider: body.atsProvider || undefined,
      resumeId: body.resumeId || undefined,
      resumeTitle: body.resumeTitle || undefined,
      coverNote: body.coverNote || undefined,
      status: body.status || 'applied',
      matchScore: typeof body.matchScore === 'number' ? body.matchScore : undefined,
      applyMethod:
        body.applyMethod === 'tailored' || body.applyMethod === 'external-ats'
          ? body.applyMethod
          : 'quick-apply',
      appliedAt: now,
      updatedAt: now,
    };

    const saved = await dbSaveApplication(application);
    return NextResponse.json({ success: true, application: saved }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/applications]', err);
    return NextResponse.json({ error: 'Failed to save application' }, { status: 500 });
  }
}
