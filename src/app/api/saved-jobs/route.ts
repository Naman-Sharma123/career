import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, updateUserSavedJobs } from '@/lib/auth';
import { DYNAMIC_JOBS, DYNAMIC_INTERNSHIPS } from '@/data/listingsData';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'You must be logged in to view saved jobs' },
        { status: 401 }
      );
    }

    const savedIds = user.savedJobIds || [];

    // Also populate full details if matched
    const savedJobsDetails = savedIds.map((id: string) => {
      const job = DYNAMIC_JOBS.find((j) => j.id === id);
      if (job) return { type: 'job', ...job };
      const internship = DYNAMIC_INTERNSHIPS.find((i) => i.id === id);
      if (internship) return { type: 'internship', ...internship };
      return { id, title: 'Saved Opportunity', type: 'job' };
    });

    return NextResponse.json({
      success: true,
      savedJobIds: savedIds,
      savedJobs: savedJobsDetails,
    });
  } catch (error) {
    console.error('Error fetching saved jobs:', error);
    return NextResponse.json(
      { error: 'Internal server error while fetching saved jobs' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'You must be logged in to save jobs' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { jobId } = body;

    if (!jobId || typeof jobId !== 'string') {
      return NextResponse.json(
        { error: 'Valid jobId is required' },
        { status: 400 }
      );
    }

    const currentSaved = user.savedJobIds || [];
    let updatedSaved = [...currentSaved];

    if (!updatedSaved.includes(jobId)) {
      updatedSaved.push(jobId);
      updateUserSavedJobs(user.id, updatedSaved);
    }

    return NextResponse.json({
      success: true,
      message: 'Job saved successfully',
      savedJobIds: updatedSaved,
    });
  } catch (error) {
    console.error('Error saving job:', error);
    return NextResponse.json(
      { error: 'Internal server error while saving job' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'You must be logged in to remove saved jobs' },
        { status: 401 }
      );
    }

    // Support both URL search param (?jobId=xxx) and JSON body
    let jobId: string | null = req.nextUrl.searchParams.get('jobId');

    if (!jobId) {
      try {
        const body = await req.json();
        jobId = body.jobId;
      } catch {
        // body might be empty if query param was intended
      }
    }

    if (!jobId || typeof jobId !== 'string') {
      return NextResponse.json(
        { error: 'Valid jobId is required' },
        { status: 400 }
      );
    }

    const currentSaved = user.savedJobIds || [];
    const updatedSaved = currentSaved.filter((id: string) => id !== jobId);
    updateUserSavedJobs(user.id, updatedSaved);

    return NextResponse.json({
      success: true,
      message: 'Job removed from saved jobs',
      savedJobIds: updatedSaved,
    });
  } catch (error) {
    console.error('Error removing saved job:', error);
    return NextResponse.json(
      { error: 'Internal server error while removing saved job' },
      { status: 500 }
    );
  }
}
