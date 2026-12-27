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

// Cache total row counts (both unfiltered & per-filter combination) for 10 min
const countCache = new Map<string, { value: number; ts: number }>();
const COUNT_TTL_MS = 10 * 60 * 1000;
const MAX_COUNT_CACHE = 300;

function getCachedCount(key: string): number | null {
  const entry = countCache.get(key);
  if (entry && Date.now() - entry.ts < COUNT_TTL_MS) return entry.value;
  return null;
}

function setCachedCount(key: string, value: number) {
  if (countCache.size >= MAX_COUNT_CACHE) {
    const oldest = countCache.keys().next().value;
    if (oldest) countCache.delete(oldest);
  }
  countCache.set(key, { value, ts: Date.now() });
}

export interface NeonQueryOptions {
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
  workMode?: string;
  workModes?: string[];
  locations?: string[];
  companies?: string[];
  postedBy?: string[];
  departments?: string[];
  industries?: string[];
  roleCategories?: string[];
  freshnessDays?: number | null;
  maxExpYrs?: number | null;
  salaryBuckets?: string[];
}

function locationToPatterns(loc: string): string[] {
  const l = loc.trim().toLowerCase();
  if (l === 'bengaluru' || l === 'bangalore') return ['%bengaluru%', '%bangalore%'];
  if (l === 'gurugram' || l === 'gurgaon') return ['%gurugram%', '%gurgaon%'];
  if (l === 'delhi' || l === 'new delhi' || l === 'delhi ncr') return ['%delhi%', '%new delhi%', '%ncr%'];
  if (l === 'mumbai') return ['%mumbai%'];
  if (l === 'hyderabad') return ['%hyderabad%'];
  if (l === 'pune') return ['%pune%'];
  if (l === 'chennai') return ['%chennai%'];
  if (l === 'noida') return ['%noida%'];
  if (l === 'kolkata') return ['%kolkata%'];
  if (l === 'ahmedabad') return ['%ahmedabad%'];
  if (l === 'india') return ['%india%', '%bengaluru%', '%bangalore%', '%hyderabad%', '%pune%', '%mumbai%', '%chennai%', '%noida%', '%gurugram%', '%gurgaon%', '%delhi%'];
  return [`%${loc.trim()}%`];
}

function deptToRegex(dept: string): string | null {
  const d = dept.toLowerCase();
  if (d.includes('ai') || d.includes('data')) return '\\m(ai|ml|machine learning|deep learning|data scien|data engineer|data analyst|nlp|llm|computer vision|analytics)\\M';
  if (d.includes('product') || d.includes('design')) return '\\m(product manager|product lead|ux|ui/ux|designer|figma|design system|brand)\\M';
  if (d.includes('growth') || d.includes('marketing')) return '\\m(marketing|growth|seo|content|copywriter|social media|sales|account executive|bdr|sdr|business dev)\\M';
  if (d.includes('operation') || d.includes('finance')) return '\\m(finance|accountant|accounting|audit|payroll|tax|compliance|legal|operations|hr|human resources|recruit|talent)\\M';
  if (d.includes('engineer') || d.includes('tech')) return '\\m(engineer|developer|software|backend|frontend|fullstack|full-stack|devops|sre|architect|cloud|qa|sdet|mobile|ios|android)\\M';
  return null;
}

function industryToRegex(ind: string): string | null {
  const t = ind.toLowerCase();
  if (t.includes('fintech')) return '(fintech|bank|payment|stripe|credit|finance|crypto|blockchain|trading)';
  if (t.includes('ai & machine')) return '\\m(ai|llm|machine learning|deep learning|openai|anthropic|nlp|computer vision)\\M';
  if (t.includes('health')) return '(health|medical|biotech|clinical|pharma|hospital)';
  if (t.includes('e-commerce') || t.includes('ecommerce')) return '(ecommerce|e-commerce|retail|shopify|marketplace|shopping)';
  if (t.includes('edtech')) return '(edtech|education|learning|university|course|student)';
  if (t.includes('media')) return '(game|gaming|media|video|music|streaming|entertainment|content)';
  if (t.includes('cloud') || t.includes('cyber')) return '(security|cyber|cloud|aws|devops|kubernetes|infra|datadog)';
  if (t.includes('logistics')) return '(logistics|supply chain|delivery|mobility|automotive|uber|shipping)';
  if (t.includes('consult')) return '(consult|agency|outsourc|advisory)';
  return null;
}

function roleCategoryToRegex(rc: string): string | null {
  const t = rc.toLowerCase();
  if (t.includes('frontend')) return '(frontend|front-end|react|vue|angular|ui developer)';
  if (t.includes('backend')) return '(backend|back-end|node|golang|django|java|api|microservices)';
  if (t.includes('full-stack')) return '(full.?stack|mern|mean|next\\.?js)';
  if (t.includes('mobile')) return '(mobile|android|ios|flutter|react native|swift|kotlin)';
  if (t.includes('devops')) return '(devops|sre|platform|infrastructure|kubernetes|cloud engineer)';
  if (t.includes('ai / ml') || t.includes('ai/ml')) return '(data scien|machine learning|\\mml\\M|ai engineer|deep learning|nlp)';
  if (t.includes('data analytics')) return '(data analyst|business intelligence|\\mbi\\M|sql|analytics|power bi|tableau)';
  if (t.includes('qa')) return '(\\mqa\\M|quality|test|sdet|automation)';
  if (t.includes('product manage')) return '(product manager|product lead|\\mpm\\M|product owner)';
  if (t.includes('ux')) return '(ui/ux|\\mux\\M|designer|graphic|brand|creative)';
  if (t.includes('marketing')) return '(marketing|seo|growth|content|copywriter|social)';
  if (t.includes('sales')) return '(sales|business dev|account exec|bdr|sdr)';
  if (t.includes('finance')) return '(finance|accountant|audit|payroll|tax)';
  if (t.includes('human resources')) return '(\\mhr\\M|human resources|recruit|talent|people)';
  if (t.includes('customer success')) return '(customer|support|success|operations|\\mops\\M)';
  if (t.includes('software dev')) return '(software|engineer|developer|architect)';
  return null;
}

function postedByToSource(label: string): string {
  return label.replace(/\s*\(Direct ATS\)\s*/i, '').replace(/Company Careers Page/i, 'Direct').trim();
}

export async function queryJobsFromNeon(opts: NeonQueryOptions) {
  const sql = getNeonSql();
  if (!sql) return null;

  const safeLimit = Math.min(Math.max(Number(opts.limit) || 50, 1), 100);
  const safePage = Math.max(Number(opts.page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;
  const q = (opts.search || '').trim();
  const sort = opts.sort || 'newest';

  const whereClauses: string[] = [];
  const params: any[] = [];
  const addParam = (val: any) => {
    params.push(val);
    return `$${params.length}`;
  };

  // 1. Search (uses GIN FTS + GIN pg_trgm indexes)
  let searchRankSql = '';
  if (q) {
    const pText = addParam(q);
    const pLike = addParam(`%${q}%`);
    whereClauses.push(
      `(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(company, '') || ' ' || coalesce(location, '') || ' ' || left(coalesce(description, ''), 1200)) @@ websearch_to_tsquery('english', ${pText}) OR title ILIKE ${pLike} OR company ILIKE ${pLike} OR location ILIKE ${pLike})`
    );
    searchRankSql = `CASE WHEN title ILIKE ${pLike} THEN 0 ELSE 1 END, `;
  }

  // 2. Work modes (Remote / Hybrid / On-site)
  const wmList = [
    ...(opts.workModes || []),
    ...(opts.workMode && opts.workMode !== 'All' ? [opts.workMode] : []),
  ]
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (wmList.length > 0 && wmList.length < 3) {
    const wmConds: string[] = [];
    for (const wm of wmList) {
      if (wm === 'remote') {
        wmConds.push(`(location ILIKE '%remote%' OR title ILIKE '%remote%')`);
      } else if (wm === 'hybrid') {
        wmConds.push(`(location ILIKE '%hybrid%' OR title ILIKE '%hybrid%')`);
      } else {
        wmConds.push(`(location NOT ILIKE '%remote%' AND location NOT ILIKE '%hybrid%' AND title NOT ILIKE '%remote%')`);
      }
    }
    whereClauses.push(`(${wmConds.join(' OR ')})`);
  }

  // 3. Locations (multi-select, merges Bengaluru/Bangalore etc.)
  const locs = (opts.locations || []).filter(Boolean);
  if (locs.length > 0) {
    const locConds: string[] = [];
    for (const loc of locs) {
      const pats = locationToPatterns(loc);
      for (const pat of pats) {
        const p = addParam(pat);
        locConds.push(`location ILIKE ${p}`);
      }
      if (loc.trim().toLowerCase() === 'india') {
        locConds.push(`LOWER(COALESCE(country, '')) IN ('in', 'ind', 'india')`);
      }
    }
    whereClauses.push(`(${locConds.join(' OR ')})`);
  }

  // 4. Companies (multi-select, exact case-insensitive)
  const comps = (opts.companies || []).map((c) => c.trim().toLowerCase()).filter(Boolean);
  if (comps.length > 0) {
    const p = addParam(comps);
    whereClauses.push(`LOWER(COALESCE(company, '')) = ANY(${p}::text[])`);
  }

  // 5. Posted by (source / ATS provider)
  const pbs = (opts.postedBy || []).map(postedByToSource).map((s) => s.toLowerCase()).filter(Boolean);
  if (pbs.length > 0) {
    const p = addParam(pbs);
    whereClauses.push(
      `(LOWER(COALESCE(source, '')) = ANY(${p}::text[]) OR LOWER(COALESCE("atsProvider", '')) = ANY(${p}::text[]))`
    );
  }

  // 6. Departments (category)
  const depts = (opts.departments || []).map(deptToRegex).filter(Boolean) as string[];
  if (depts.length > 0) {
    const conds = depts.map((rgx) => {
      const p = addParam(rgx);
      return `(title ~* ${p})`;
    });
    whereClauses.push(`(${conds.join(' OR ')})`);
  }

  // 7. Industries
  const inds = (opts.industries || []).map(industryToRegex).filter(Boolean) as string[];
  if (inds.length > 0) {
    const conds = inds.map((rgx) => {
      const p = addParam(rgx);
      return `(coalesce(company,'') || ' ' || coalesce(title,'') || ' ' || left(coalesce(description,''), 400)) ~* ${p}`;
    });
    whereClauses.push(`(${conds.join(' OR ')})`);
  }

  // 8. Role Categories
  const rcs = (opts.roleCategories || []).map(roleCategoryToRegex).filter(Boolean) as string[];
  if (rcs.length > 0) {
    const conds = rcs.map((rgx) => {
      const p = addParam(rgx);
      return `title ~* ${p}`;
    });
    whereClauses.push(`(${conds.join(' OR ')})`);
  }

  // 9. Freshness (posted within N days)
  if (opts.freshnessDays && opts.freshnessDays > 0) {
    const cutoffIso = new Date(Date.now() - opts.freshnessDays * 86400000).toISOString();
    const p = addParam(cutoffIso);
    whereClauses.push(`COALESCE("postedDate", "createdAt") >= ${p}::timestamptz`);
  }

  // 10. Experience ceiling (maxExpYrs)
  if (typeof opts.maxExpYrs === 'number' && opts.maxExpYrs < 15) {
    if (opts.maxExpYrs <= 1) {
      whereClauses.push(
        `(experience ILIKE '%entry%' OR experience ILIKE '%intern%' OR experience ILIKE '%junior%' OR experience ILIKE '%0-1%' OR title ~* '\\m(intern|fresher|junior|jr\\.?|graduate|entry|trainee)\\M')`
      );
    } else if (opts.maxExpYrs <= 4) {
      whereClauses.push(
        `(experience NOT ILIKE '%lead%' AND experience NOT ILIKE '%senior%' AND title !~* '\\m(director|vp|vice president|head of|principal|staff|chief)\\M')`
      );
    } else if (opts.maxExpYrs <= 8) {
      whereClauses.push(`title !~* '\\m(director|vp|vice president|head of|chief)\\M'`);
    }
  }

  // 11. Salary disclosed / not disclosed
  const sals = (opts.salaryBuckets || []).filter(Boolean);
  if (sals.length > 0) {
    const wantsNotDisclosed = sals.some((s) => /not disclosed/i.test(s));
    const wantsDisclosed = sals.some((s) => !/not disclosed/i.test(s));
    if (wantsNotDisclosed && !wantsDisclosed) {
      whereClauses.push(`(salary IS NULL OR salary = '' OR salary ILIKE '%competitive%' OR salary ILIKE '%not disclosed%')`);
    } else if (wantsDisclosed && !wantsNotDisclosed) {
      whereClauses.push(`(salary IS NOT NULL AND salary <> '' AND salary NOT ILIKE '%competitive%' AND salary NOT ILIKE '%not disclosed%')`);
    }
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const orderSql =
    sort === 'oldest'
      ? `ORDER BY "postedDate" ASC NULLS LAST, "createdAt" ASC`
      : sort === 'salary_desc'
      ? `ORDER BY (CASE WHEN salary IS NOT NULL AND salary <> '' THEN 0 ELSE 1 END), "postedDate" DESC NULLS LAST`
      : `ORDER BY ${searchRankSql}"postedDate" DESC NULLS LAST, "createdAt" DESC`;

  const cacheKey = JSON.stringify({ whereSql, params });
  const cachedTotal = getCachedCount(cacheKey);

  const selectCols = `
    id, title, company, location, country, state, city, "jobType", "employmentType",
    experience, salary, LEFT(description, 600) AS description, skills, source, "sourceJobId",
    "sourceUrl", "resolvedUrl", "atsProvider", "postedDate", "createdAt", "updatedAt"
  `;

  const limitParamIdx = params.length + 1;
  const offsetParamIdx = params.length + 2;
  const rowsSql = `SELECT ${selectCols} FROM job_scrape ${whereSql} ${orderSql} LIMIT $${limitParamIdx} OFFSET $${offsetParamIdx}`;
  const rowsParams = [...params, safeLimit, offset];

  let rows: any[];
  let totalJobs = 0;

  const normalizeRows = (res: any) => (Array.isArray(res) ? res : res?.rows || []);

  if (cachedTotal !== null) {
    rows = normalizeRows(await sql.query(rowsSql, rowsParams));
    totalJobs = cachedTotal;
  } else {
    const countSql = `SELECT COUNT(*)::int AS total FROM job_scrape ${whereSql}`;
    const [r, c] = await Promise.all([sql.query(rowsSql, rowsParams), sql.query(countSql, params)]);
    rows = normalizeRows(r);
    const cRows = normalizeRows(c);
    totalJobs = Number(cRows?.[0]?.total ?? rows.length);
    setCachedCount(cacheKey, totalJobs);
  }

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

// ============================================================================
// REAL DATABASE-WIDE FACETS (ALL 42K+ LIVE JOBS!)
// ============================================================================
export async function queryJobFacetsFromNeon() {
  const sql = getNeonSql();
  if (!sql) return null;

  const [
    totalRes,
    wmRes,
    freshRes,
    srcRes,
    compRes,
    locRes,
    deptRes,
    salRes,
    expRes,
    indRes,
    rcRes,
  ] = await Promise.all([
    sql`SELECT COUNT(*)::int AS total FROM job_scrape`,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE location ILIKE '%remote%' OR title ILIKE '%remote%')::int AS remote_cnt,
        COUNT(*) FILTER (WHERE (location ILIKE '%hybrid%' OR title ILIKE '%hybrid%') AND location NOT ILIKE '%remote%' AND title NOT ILIKE '%remote%')::int AS hybrid_cnt
      FROM job_scrape
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE COALESCE("postedDate","createdAt") >= NOW() - INTERVAL '1 day')::int AS d1,
        COUNT(*) FILTER (WHERE COALESCE("postedDate","createdAt") >= NOW() - INTERVAL '3 days')::int AS d3,
        COUNT(*) FILTER (WHERE COALESCE("postedDate","createdAt") >= NOW() - INTERVAL '7 days')::int AS d7,
        COUNT(*) FILTER (WHERE COALESCE("postedDate","createdAt") >= NOW() - INTERVAL '15 days')::int AS d15,
        COUNT(*) FILTER (WHERE COALESCE("postedDate","createdAt") >= NOW() - INTERVAL '30 days')::int AS d30
      FROM job_scrape
    `,
    sql`
      SELECT COALESCE(NULLIF(TRIM(source), ''), 'Direct') AS label, COUNT(*)::int AS count
      FROM job_scrape
      GROUP BY 1
      ORDER BY count DESC
      LIMIT 30
    `,
    sql`
      SELECT TRIM(company) AS label, COUNT(*)::int AS count
      FROM job_scrape
      WHERE company IS NOT NULL AND TRIM(company) <> ''
      GROUP BY 1
      ORDER BY count DESC
      LIMIT 80
    `,
    sql`
      WITH cleaned AS (
        SELECT
          CASE
            WHEN location ~* '(bengaluru|bangalore)' THEN 'Bengaluru'
            WHEN location ~* '(gurugram|gurgaon)' THEN 'Gurugram'
            WHEN location ~* '(new delhi|\\mdelhi\\M|delhi ncr)' THEN 'Delhi NCR'
            WHEN location ~* 'hyderabad' THEN 'Hyderabad'
            WHEN location ~* 'pune' THEN 'Pune'
            WHEN location ~* 'mumbai' THEN 'Mumbai'
            WHEN location ~* 'noida' THEN 'Noida'
            WHEN location ~* 'chennai' THEN 'Chennai'
            WHEN location ~* 'kolkata' THEN 'Kolkata'
            WHEN location ~* 'ahmedabad' THEN 'Ahmedabad'
            WHEN location ~* 'jaipur' THEN 'Jaipur'
            WHEN location ~* 'kochi|cochin' THEN 'Kochi'
            WHEN location ~* 'san francisco' THEN 'San Francisco'
            WHEN location ~* 'new york' THEN 'New York'
            WHEN location ~* 'seattle' THEN 'Seattle'
            WHEN location ~* 'austin' THEN 'Austin'
            WHEN location ~* 'london' THEN 'London'
            WHEN location ~* 'berlin' THEN 'Berlin'
            WHEN location ~* 'munich' THEN 'Munich'
            WHEN location ~* 'amsterdam' THEN 'Amsterdam'
            WHEN location ~* 'dublin' THEN 'Dublin'
            WHEN location ~* 'paris' THEN 'Paris'
            WHEN location ~* 'toronto' THEN 'Toronto'
            WHEN location ~* 'singapore' THEN 'Singapore'
            WHEN location ~* 'sydney' THEN 'Sydney'
            WHEN location ~* 'tokyo' THEN 'Tokyo'
            WHEN location ~* 'remote' THEN 'Remote'
            WHEN location ~* 'india' THEN 'India'
            ELSE NULLIF(TRIM(split_part(split_part(location, ',', 1), ';', 1)), '')
          END AS loc_bucket
        FROM job_scrape
        WHERE location IS NOT NULL AND TRIM(location) <> ''
      )
      SELECT loc_bucket AS label, COUNT(*)::int AS count
      FROM cleaned
      WHERE loc_bucket IS NOT NULL AND length(loc_bucket) BETWEEN 2 AND 32
      GROUP BY 1
      ORDER BY count DESC
      LIMIT 80
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE title ~* '\\m(engineer|developer|software|backend|frontend|fullstack|full-stack|devops|sre|architect|cloud|qa|sdet|mobile|ios|android)\\M')::int AS eng,
        COUNT(*) FILTER (WHERE title ~* '\\m(ai|ml|machine learning|deep learning|data scien|data engineer|data analyst|nlp|llm|computer vision|analytics)\\M')::int AS ai_data,
        COUNT(*) FILTER (WHERE title ~* '\\m(product manager|product lead|ux|ui/ux|designer|figma|design system|brand)\\M')::int AS prod_design,
        COUNT(*) FILTER (WHERE title ~* '\\m(marketing|growth|seo|content|copywriter|social media|sales|account executive|bdr|sdr|business dev)\\M')::int AS growth_mkt,
        COUNT(*) FILTER (WHERE title ~* '\\m(finance|accountant|accounting|audit|payroll|tax|compliance|legal|operations|hr|human resources|recruit|talent)\\M')::int AS ops_fin
      FROM job_scrape
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE salary IS NULL OR salary = '' OR salary ILIKE '%competitive%' OR salary ILIKE '%not disclosed%')::int AS not_disclosed,
        COUNT(*) FILTER (WHERE salary IS NOT NULL AND salary <> '' AND salary NOT ILIKE '%competitive%' AND salary NOT ILIKE '%not disclosed%')::int AS disclosed
      FROM job_scrape
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE experience ILIKE '%entry%' OR experience ILIKE '%intern%' OR experience ILIKE '%0-1%')::int AS entry_cnt,
        COUNT(*) FILTER (WHERE experience ILIKE '%mid%' OR experience ILIKE '%2-4%')::int AS mid_cnt,
        COUNT(*) FILTER (WHERE experience ILIKE '%senior%' OR experience ILIKE '%5+%')::int AS senior_cnt,
        COUNT(*) FILTER (WHERE experience ILIKE '%lead%' OR experience ILIKE '%staff%')::int AS lead_cnt
      FROM job_scrape
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(fintech|bank|payment|stripe|credit|finance|crypto|blockchain|trading)')::int AS fintech,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '\\m(ai|llm|machine learning|deep learning|openai|anthropic|nlp|computer vision)\\M')::int AS ai_ml,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(security|cyber|cloud|aws|devops|kubernetes|infra|datadog)')::int AS cloud_sec,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(health|medical|biotech|clinical|pharma|hospital)')::int AS health,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(ecommerce|e-commerce|retail|shopify|marketplace|shopping)')::int AS ecom,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(edtech|education|learning|university|course|student)')::int AS edtech,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(game|gaming|media|video|music|streaming|entertainment)')::int AS media,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(logistics|supply chain|delivery|mobility|automotive|uber|shipping)')::int AS logistics,
        COUNT(*) FILTER (WHERE (coalesce(company,'') || ' ' || coalesce(title,'')) ~* '(consult|agency|outsourc|advisory)')::int AS consulting
      FROM job_scrape
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE title ~* '(frontend|front-end|react|vue|angular|ui developer)')::int AS frontend,
        COUNT(*) FILTER (WHERE title ~* '(backend|back-end|node|golang|django|java|api|microservices)')::int AS backend,
        COUNT(*) FILTER (WHERE title ~* '(full.?stack|mern|mean|next\\.?js)')::int AS fullstack,
        COUNT(*) FILTER (WHERE title ~* '(mobile|android|ios|flutter|react native|swift|kotlin)')::int AS mobile,
        COUNT(*) FILTER (WHERE title ~* '(devops|sre|platform|infrastructure|kubernetes|cloud engineer)')::int AS devops,
        COUNT(*) FILTER (WHERE title ~* '(data scien|machine learning|\\mml\\M|ai engineer|deep learning|nlp)')::int AS aiml,
        COUNT(*) FILTER (WHERE title ~* '(data analyst|business intelligence|\\mbi\\M|sql|analytics|power bi|tableau)')::int AS analytics,
        COUNT(*) FILTER (WHERE title ~* '(\\mqa\\M|quality|test|sdet|automation)')::int AS qa,
        COUNT(*) FILTER (WHERE title ~* '(product manager|product lead|\\mpm\\M|product owner)')::int AS pm,
        COUNT(*) FILTER (WHERE title ~* '(ui/ux|\\mux\\M|designer|graphic|brand|creative)')::int AS ux,
        COUNT(*) FILTER (WHERE title ~* '(marketing|seo|growth|content|copywriter|social)')::int AS mkt,
        COUNT(*) FILTER (WHERE title ~* '(sales|business dev|account exec|bdr|sdr)')::int AS sales,
        COUNT(*) FILTER (WHERE title ~* '(finance|accountant|audit|payroll|tax)')::int AS finance,
        COUNT(*) FILTER (WHERE title ~* '(\\mhr\\M|human resources|recruit|talent|people)')::int AS hr,
        COUNT(*) FILTER (WHERE title ~* '(customer|support|success|operations|\\mops\\M)')::int AS ops
      FROM job_scrape
    `,
  ]);

  const totalJobs = Number(totalRes?.[0]?.total || 0);
  const remoteCnt = Number(wmRes?.[0]?.remote_cnt || 0);
  const hybridCnt = Number(wmRes?.[0]?.hybrid_cnt || 0);
  const onsiteCnt = Math.max(0, totalJobs - remoteCnt - hybridCnt);
  const f = freshRes?.[0] || {};
  const d = deptRes?.[0] || {};
  const sal = salRes?.[0] || {};
  const ex = expRes?.[0] || {};
  const ind = indRes?.[0] || {};
  const rc = rcRes?.[0] || {};

  const sortDesc = (arr: { value: string; label: string; count: number }[]) =>
    arr.filter((x) => x.count > 0).sort((a, b) => b.count - a.count);

  const postedByRaw = (srcRes || []).map((r: any) => ({
    value: r.label,
    label: ['Greenhouse', 'Lever', 'Ashby', 'Workday', 'SmartRecruiters'].includes(r.label)
      ? `${r.label} (Direct ATS)`
      : r.label,
    count: Number(r.count || 0),
  }));

  return {
    totalJobs,
    workModes: [
      { value: 'On-site', label: 'Work from office', count: onsiteCnt },
      { value: 'Remote', label: 'Remote', count: remoteCnt },
      { value: 'Hybrid', label: 'Hybrid', count: hybridCnt },
    ],
    departments: sortDesc([
      { value: 'Engineering & Tech', label: 'Engineering & Tech', count: Number(d.eng || 0) },
      { value: 'Growth & Marketing', label: 'Growth & Marketing', count: Number(d.growth_mkt || 0) },
      { value: 'Operations & Finance', label: 'Operations & Finance', count: Number(d.ops_fin || 0) },
      { value: 'AI & Data Science', label: 'AI & Data Science', count: Number(d.ai_data || 0) },
      { value: 'Product & Design', label: 'Product & Design', count: Number(d.prod_design || 0) },
    ]),
    locations: (locRes || []).map((r: any) => ({
      value: r.label,
      label: r.label,
      count: Number(r.count || 0),
    })),
    topCompanies: (compRes || []).map((r: any) => ({
      value: r.label,
      label: r.label,
      count: Number(r.count || 0),
    })),
    postedBy: postedByRaw,
    industries: sortDesc([
      { value: 'SaaS & Software Product', label: 'SaaS & Software Product', count: Math.max(0, totalJobs - Number(ind.fintech || 0) - Number(ind.ai_ml || 0) - Number(ind.cloud_sec || 0) - Number(ind.health || 0)) },
      { value: 'Cloud & Cybersecurity', label: 'Cloud & Cybersecurity', count: Number(ind.cloud_sec || 0) },
      { value: 'Fintech & Banking', label: 'Fintech & Banking', count: Number(ind.fintech || 0) },
      { value: 'AI & Machine Learning', label: 'AI & Machine Learning', count: Number(ind.ai_ml || 0) },
      { value: 'Healthcare & Biotech', label: 'Healthcare & Biotech', count: Number(ind.health || 0) },
      { value: 'E-commerce & Retail', label: 'E-commerce & Retail', count: Number(ind.ecom || 0) },
      { value: 'Logistics & Mobility', label: 'Logistics & Mobility', count: Number(ind.logistics || 0) },
      { value: 'Media & Gaming', label: 'Media & Gaming', count: Number(ind.media || 0) },
      { value: 'EdTech & Learning', label: 'EdTech & Learning', count: Number(ind.edtech || 0) },
      { value: 'Consulting & Services', label: 'Consulting & Services', count: Number(ind.consulting || 0) },
    ]),
    roleCategories: sortDesc([
      { value: 'Customer Success & Ops', label: 'Customer Success & Ops', count: Number(rc.ops || 0) },
      { value: 'Sales & Business Dev', label: 'Sales & Business Dev', count: Number(rc.sales || 0) },
      { value: 'Backend Engineering', label: 'Backend Engineering', count: Number(rc.backend || 0) },
      { value: 'Marketing & Communication', label: 'Marketing & Communication', count: Number(rc.mkt || 0) },
      { value: 'DevOps & Cloud', label: 'DevOps & Cloud', count: Number(rc.devops || 0) },
      { value: 'QA & Testing', label: 'QA & Testing', count: Number(rc.qa || 0) },
      { value: 'Data Analytics & BI', label: 'Data Analytics & BI', count: Number(rc.analytics || 0) },
      { value: 'Product Management', label: 'Product Management', count: Number(rc.pm || 0) },
      { value: 'Human Resources', label: 'Human Resources', count: Number(rc.hr || 0) },
      { value: 'UX & Design', label: 'UX & Design', count: Number(rc.ux || 0) },
      { value: 'Finance & Accounting', label: 'Finance & Accounting', count: Number(rc.finance || 0) },
      { value: 'Frontend Engineering', label: 'Frontend Engineering', count: Number(rc.frontend || 0) },
      { value: 'AI / ML & Data Science', label: 'AI / ML & Data Science', count: Number(rc.aiml || 0) },
      { value: 'Full-Stack Development', label: 'Full-Stack Development', count: Number(rc.fullstack || 0) },
      { value: 'Mobile Development', label: 'Mobile Development', count: Number(rc.mobile || 0) },
    ]),
    salaries: [
      { value: 'Disclosed Salary', label: 'Salary Disclosed', count: Number(sal.disclosed || 0) },
      { value: 'Not Disclosed', label: 'Not Disclosed', count: Number(sal.not_disclosed || 0) },
    ],
    freshness: [
      { value: '1', label: 'Last 1 day', count: Number(f.d1 || 0) },
      { value: '3', label: 'Last 3 days', count: Number(f.d3 || 0) },
      { value: '7', label: 'Last 7 days', count: Number(f.d7 || 0) },
      { value: '15', label: 'Last 15 days', count: Number(f.d15 || 0) },
      { value: '30', label: 'Last 30 days', count: Number(f.d30 || 0) },
    ],
    experience: [
      { value: 'Entry Level (0-1 yr)', label: 'Entry Level (0-1 yr)', count: Number(ex.entry_cnt || 0) },
      { value: 'Mid Level (2-4 yrs)', label: 'Mid Level (2-4 yrs)', count: Number(ex.mid_cnt || 0) },
      { value: 'Senior (5+ yrs)', label: 'Senior (5+ yrs)', count: Number(ex.senior_cnt || 0) },
      { value: 'Lead / Staff', label: 'Lead / Staff', count: Number(ex.lead_cnt || 0) },
    ],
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
    },
    source: 'neon-direct',
  };
}
