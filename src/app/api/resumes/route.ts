import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { dbListUserResumes, dbSaveResume } from '@/lib/career-db';
import type { StoredResume } from '@/lib/career-types';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const resumes = await dbListUserResumes(user.id);
    return NextResponse.json({ success: true, resumes });
  } catch (err) {
    console.error('[GET /api/resumes]', err);
    return NextResponse.json({ error: 'Failed to load resumes' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();
    if (!body || typeof body.title !== 'string' || !body.title.trim()) {
      return NextResponse.json({ error: 'Resume title is required' }, { status: 400 });
    }

    const existing = await dbListUserResumes(user.id);
    const now = new Date().toISOString();
    const shouldBeDefault = Boolean(body.isDefault) || existing.length === 0;

    const resume: StoredResume = {
      id: typeof body.id === 'string' && body.id.trim()
        ? body.id.trim()
        : `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      userId: user.id,
      title: body.title.trim().slice(0, 180),
      mode: body.mode === 'latex' || body.mode === 'upload' ? body.mode : 'template',
      templateId: body.templateId,
      targetJobTitle: body.targetJobTitle || undefined,
      targetCompany: body.targetCompany || undefined,
      resumeData: body.resumeData || undefined,
      latexCode: typeof body.latexCode === 'string' ? body.latexCode : undefined,
      plainText: typeof body.plainText === 'string' ? body.plainText : '',
      fileName: body.fileName || undefined,
      fileSize: typeof body.fileSize === 'number' ? body.fileSize : undefined,
      atsScore: typeof body.atsScore === 'number' ? body.atsScore : undefined,
      isDefault: shouldBeDefault,
      createdAt: body.createdAt || now,
      updatedAt: now,
    };

    const saved = await dbSaveResume(resume);
    return NextResponse.json({ success: true, resume: saved }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/resumes]', err);
    return NextResponse.json({ error: 'Failed to save resume' }, { status: 500 });
  }
}
