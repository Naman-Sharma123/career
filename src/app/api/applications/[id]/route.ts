import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { dbDeleteApplication, dbUpdateApplicationStatus } from '@/lib/career-db';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = await dbUpdateApplicationStatus(user.id, id, {
    status: body?.status,
    coverNote: body?.coverNote,
  });
  if (!updated) return NextResponse.json({ error: 'Application not found' }, { status: 404 });
  return NextResponse.json({ success: true, application: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await dbDeleteApplication(user.id, id);
  return NextResponse.json({ success: true });
}
