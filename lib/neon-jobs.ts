import { neon } from '@neondatabase/serverless';

function getNeonSql() {
  const url = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  if (!url || (!url.startsWith('postgres://') && !url.startsWith('postgresql://'))) {
    return null;
  }
  try {
    return neon(url);
  } catch {
    return null;
  }
}

export async function queryJobsFromNeon({
  search = '',
  page = 1,
  limit = 50,
  sort = 'newest',
}: {
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
}) {
  const sql = getNeonSql();
  if (!sql) return null;

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;
  const q = search.trim();

  let rows: any[];
  let countRows: any[];

  if (q) {
    const pattern = `%${q}%`;
    if (sort === 'oldest') {
      rows = await sql`
        SELECT id, title, company, location, country, state, city, "jobType", "employmentType",
               experience, salary, description, skills, source, "sourceJobId", "sourceUrl",
               "resolvedUrl", "atsProvider", "postedDate", "createdAt", "updatedAt"
        FROM job_scrape
        WHERE title ILIKE ${pattern}
           OR company ILIKE ${pattern}
           OR location ILIKE ${pattern}
           OR description ILIKE ${pattern}
           OR EXISTS (SELECT 1 FROM unnest(skills) s WHERE s ILIKE ${pattern})
        ORDER BY "postedDate" ASC NULLS LAST, "createdAt" ASC
        LIMIT ${safeLimit} OFFSET ${offset}
      `;
    } else {
      rows = await sql`
        SELECT id, title, company, location, country, state, city, "jobType", "employmentType",
               experience, salary, description, skills, source, "sourceJobId", "sourceUrl",
               "resolvedUrl", "atsProvider", "postedDate", "createdAt", "updatedAt"
        FROM job_scrape
        WHERE title ILIKE ${pattern}
           OR company ILIKE ${pattern}
           OR location ILIKE ${pattern}
           OR description ILIKE ${pattern}
           OR EXISTS (SELECT 1 FROM unnest(skills) s WHERE s ILIKE ${pattern})
        ORDER BY "postedDate" DESC NULLS LAST, "createdAt" DESC
        LIMIT ${safeLimit} OFFSET ${offset}
      `;
    }

    countRows = await sql`
      SELECT COUNT(*)::int AS total
      FROM job_scrape
      WHERE title ILIKE ${pattern}
         OR company ILIKE ${pattern}
         OR location ILIKE ${pattern}
         OR description ILIKE ${pattern}
         OR EXISTS (SELECT 1 FROM unnest(skills) s WHERE s ILIKE ${pattern})
    `;
  } else {
    if (sort === 'oldest') {
      rows = await sql`
        SELECT id, title, company, location, country, state, city, "jobType", "employmentType",
               experience, salary, description, skills, source, "sourceJobId", "sourceUrl",
               "resolvedUrl", "atsProvider", "postedDate", "createdAt", "updatedAt"
        FROM job_scrape
        ORDER BY "postedDate" ASC NULLS LAST, "createdAt" ASC
        LIMIT ${safeLimit} OFFSET ${offset}
      `;
    } else {
      rows = await sql`
        SELECT id, title, company, location, country, state, city, "jobType", "employmentType",
               experience, salary, description, skills, source, "sourceJobId", "sourceUrl",
               "resolvedUrl", "atsProvider", "postedDate", "createdAt", "updatedAt"
        FROM job_scrape
        ORDER BY "postedDate" DESC NULLS LAST, "createdAt" DESC
        LIMIT ${safeLimit} OFFSET ${offset}
      `;
    }

    countRows = await sql`SELECT COUNT(*)::int AS total FROM job_scrape`;
  }

  const totalJobs = Number(countRows?.[0]?.total || rows.length);

  return {
    success: true,
    totalJobs,
    data: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalJobs,
      totalPages: Math.max(Math.ceil(totalJobs / safeLimit), 1),
    },
    source: 'neon-direct',
  };
}

export async function queryJobByIdFromNeon(id: string) {
  const sql = getNeonSql();
  if (!sql) return null;

  const rows = await sql`
    SELECT id, title, company, location, country, state, city, "jobType", "employmentType",
           experience, salary, description, skills, source, "sourceJobId", "sourceUrl",
           "resolvedUrl", "atsProvider", "postedDate", "createdAt", "updatedAt"
    FROM job_scrape
    WHERE id = ${id}
    LIMIT 1
  `;

  if (!rows || rows.length === 0) return null;
  return { success: true, data: rows[0], source: 'neon-direct' };
}

export async function resolveJobFromNeon(id: string) {
  const result = await queryJobByIdFromNeon(id);
  if (!result?.data) return null;
  const job = result.data;
  const targetUrl = job.resolvedUrl || job.sourceUrl || null;
  return {
    success: true,
    data: {
      jobId: job.id,
      title: job.title,
      company: job.company,
      sourceUrl: job.sourceUrl,
      resolvedUrl: targetUrl,
      atsProvider: job.atsProvider || 'Direct',
      isDirectAts: Boolean(job.atsProvider && job.atsProvider !== 'Aggregator'),
      internalApplyUrl: `/api/jobs/${job.id}/apply`,
    },
  };
}
