import { NextRequest, NextResponse } from 'next/server';
import { analyzeResumeAgainstJob } from '@/lib/ats-engine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const resumeText = typeof body?.resumeText === 'string' ? body.resumeText : '';
    const jobDescription = typeof body?.jobDescription === 'string' ? body.jobDescription : '';
    const targetTitle = typeof body?.targetTitle === 'string' ? body.targetTitle : '';

    if (!resumeText.trim()) {
      return NextResponse.json({ error: 'resumeText is required' }, { status: 400 });
    }

    const report = analyzeResumeAgainstJob(resumeText, jobDescription, targetTitle);
    return NextResponse.json({ success: true, report });
  } catch (err) {
    console.error('[POST /api/ats/analyze]', err);
    return NextResponse.json({ error: 'Failed to analyze resume' }, { status: 500 });
  }
}
