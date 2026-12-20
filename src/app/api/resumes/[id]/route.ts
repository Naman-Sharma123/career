import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { dbDeleteResume, dbListUserResumes, dbSetDefaultResume } from '@/lib/career-db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const list = await dbListUserResumes(user.id);
  const resume = list.find((r) => r.id === id);
  if (!resume) return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
  return NextResponse.json({ success: true, resume });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (body?.isDefault) {
    const ok = await dbSetDefaultResume(user.id, id);
    if (!ok) return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await dbDeleteResume(user.id, id);
  return NextResponse.json({ success: true });
}
