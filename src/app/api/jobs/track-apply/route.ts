import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { dbRecordApplyEvent } from '@/lib/db';
import { dbSaveApplication } from '@/lib/career-db';
import type { JobApplication } from '@/lib/career-types';

export async function POST(req: NextRequest) {
  const ipAddress =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '127.0.0.1';
  const userAgent = req.headers.get('user-agent') || 'unknown';

  try {
    const body = await req.json();
    const jobId = String(body?.jobId || '').trim();
    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
    }

    // Require registered signed-in account before applying or clicking Apply on Site
    const user = await requireAuth(req).catch(() => null);
    if (!user) {
      return NextResponse.json(
        {
          error: 'Please sign in or create an account before applying for jobs.',
          requireAuth: true,
        },
        { status: 401 }
      );
    }
    const isRegistered = true;

    const rawType = String(body?.applyType || 'external_site');
    const applyType: 'quick_apply' | 'external_site' | 'tailored' =
      rawType === 'quick_apply' || rawType === 'tailored' ? rawType : 'external_site';

    const applicantName = user?.name || String(body?.applicantName || '').trim() || null;
    const applicantEmail =
      user?.email || String(body?.applicantEmail || '').trim().toLowerCase() || null;
    const applicantPhone = user?.mobile || String(body?.applicantPhone || '').trim() || null;
    const linkedinUrl = String(body?.linkedinUrl || '').trim() || null;
    const portfolioUrl = String(body?.portfolioUrl || '').trim() || null;
    const coverNote = String(body?.coverNote || '').trim() || null;
    const resumeTitle = String(body?.resumeTitle || '').trim() || null;
    const applyUrl = String(body?.applyUrl || body?.sourceUrl || '').trim() || null;

    if (applyType === 'quick_apply' && !isRegistered) {
      if (!applicantName || !applicantEmail || !applicantEmail.includes('@')) {
        return NextResponse.json(
          { error: 'Please enter your full name and a valid email address to submit Quick Apply.' },
          { status: 400 }
        );
      }
    }

    // 1. Always log the event into job_apply_events in Neon PostgreSQL
    const event = await dbRecordApplyEvent({
      userId: user?.id || null,
      isRegistered,
      applicantName,
      applicantEmail,
      applicantPhone,
      linkedinUrl,
      portfolioUrl,
      jobId,
      jobTitle: body?.jobTitle ? String(body.jobTitle).slice(0, 290) : null,
      company: body?.company ? String(body.company).slice(0, 190) : null,
      atsProvider: body?.atsProvider ? String(body.atsProvider).slice(0, 95) : null,
      applyType,
      applyUrl,
      resumeTitle,
      coverNote,
      sourcePage: body?.sourcePage ? String(body.sourcePage).slice(0, 110) : null,
      ipAddress,
      userAgent,
    });

    // 2. For Quick Apply submissions, also store in job_applications table so every candidate application is saved
    let savedApplication: JobApplication | null = null;
    if (applyType === 'quick_apply') {
      const now = new Date().toISOString();
      const effectiveUserId = user?.id || `guest:${applicantEmail || 'anon'}`;
      const appRecord: JobApplication = {
        id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        userId: effectiveUserId,
        jobId,
        jobTitle: String(body?.jobTitle || 'Role'),
        company: String(body?.company || 'Company'),
        location: String(body?.location || 'Remote'),
        salary: body?.salary || undefined,
        workMode: body?.workMode || undefined,
        sourceUrl: body?.sourceUrl || undefined,
        applyUrl: applyUrl || undefined,
        atsProvider: body?.atsProvider || 'Direct',
        resumeId: body?.resumeId || undefined,
        resumeTitle: resumeTitle || undefined,
        coverNote: coverNote || undefined,
        status: 'applied',
        matchScore: typeof body?.matchScore === 'number' ? body.matchScore : undefined,
        applyMethod: 'quick-apply',
        appliedAt: now,
        updatedAt: now,
      };
      // Attach contact details into JSONB payload for recruiter/admin visibility
      savedApplication = await dbSaveApplication({
        ...appRecord,
        ...(applicantName || applicantEmail || applicantPhone
          ? ({
              applicantName: applicantName || undefined,
              applicantEmail: applicantEmail || undefined,
              applicantPhone: applicantPhone || undefined,
              linkedinUrl: linkedinUrl || undefined,
              portfolioUrl: portfolioUrl || undefined,
              isRegistered,
            } as any)
          : {}),
      });
    }

    return NextResponse.json(
      {
        success: true,
        isRegistered,
        eventId: event.id,
        application: savedApplication,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/jobs/track-apply]', err);
    return NextResponse.json({ error: 'Failed to record application event' }, { status: 500 });
  }
}
