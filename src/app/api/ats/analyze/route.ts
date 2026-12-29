import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { dbRecordAtsCheck } from '@/lib/db';
import { analyzeResumeAgainstJob } from '@/lib/ats-engine';

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req).catch(() => null);
    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in or create an account to check your ATS score.', requireAuth: true },
        { status: 401 }
      );
    }

    const body = await req.json();
    const resumeText = typeof body?.resumeText === 'string' ? body.resumeText : '';
    const jobDescription = typeof body?.jobDescription === 'string' ? body.jobDescription : '';
    const targetTitle = typeof body?.targetTitle === 'string' ? body.targetTitle : '';

    if (!resumeText.trim()) {
      return NextResponse.json({ error: 'resumeText is required' }, { status: 400 });
    }

    const report = analyzeResumeAgainstJob(resumeText, jobDescription, targetTitle);

    // Record registered user's ATS check in Neon DB (non-blocking)
    await dbRecordAtsCheck({
      userId: user.id,
      userEmail: user.email,
      targetTitle: targetTitle || null,
      overallScore: report.overallScore,
      wordCount: report.stats.wordCount,
    });

    return NextResponse.json({ success: true, report });
  } catch (err) {
    console.error('[POST /api/ats/analyze]', err);
    return NextResponse.json({ error: 'Failed to analyze resume' }, { status: 500 });
  }
}
