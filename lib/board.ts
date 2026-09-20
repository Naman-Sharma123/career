import type {
  BoardState,
  IsoDate,
  Kind,
  Opportunity,
  SortKey,
} from './types';

/** Pinned so the sample data reads the same every run. Use `new Date()` live. */
export const TODAY = new Date(2026, 8, 19);

export const KIND_LABEL: Record<Kind, string> = {
  job: 'Job',
  internship: 'Internship',
  hackathon: 'Hackathon',
};

export function parseIso(iso: IsoDate): Date {
  const [y, m, d] = iso.split('-');
  return new Date(Number(y), Number(m) - 1, Number(d));
}

export function daysLeft(iso: IsoDate, from: Date = TODAY): number {
  const ms = parseIso(iso).getTime() - from.getTime();
  return Math.round(ms / 86_400_000);
}

/** Anything inside a week gets the amber treatment on the board. */
export const CLOSING_SOON_DAYS = 7;

export function isClosingSoon(o: Opportunity, from: Date = TODAY): boolean {
  return daysLeft(o.closes, from) <= CLOSING_SOON_DAYS;
}

/** Indian formatting: lakhs above ₹1,00,000, grouped digits below. */
export function inr(amount: number): string {
  if (amount >= 100_000) {
    const lakh = amount / 100_000;
    return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)} L`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function closesLabel(days: number): string {
  if (days <= 0) return 'Closed';
  if (days === 1) return 'Closes tomorrow';
  return `Closes in ${days} days`;
}

function searchHaystack(o: Opportunity): string {
  return `${o.title} ${o.org} ${o.skills.join(' ')} ${o.city}`.toLowerCase();
}

/**
 * Every term in the query must appear somewhere in the listing, so
 * "react gurugram" narrows rather than widens.
 */
export function matchesQuery(o: Opportunity, query: string): boolean {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const hay = searchHaystack(o);
  return terms.every((t) => hay.includes(t));
}

export function matches(o: Opportunity, s: BoardState): boolean {
  if (s.kind !== 'all' && o.kind !== s.kind) return false;
  if (s.city && o.city !== s.city) return false;
  if (s.modes.length > 0 && !s.modes.includes(o.mode)) return false;
  if (s.exps.length > 0 && !s.exps.includes(o.exp)) return false;

  // A prize pool is not a salary, so a pay floor excludes hackathons entirely
  // rather than comparing two different units.
  if (s.minPay > 0 && o.payUnit === 'prize') return false;
  if (o.payUnit === 'month' && o.pay < s.minPay) return false;

  if (s.soonOnly && !isClosingSoon(o)) return false;
  if (s.savedOnly && !s.saved.includes(o.id)) return false;

  return matchesQuery(o, s.q);
}

/** Rough monthly equivalent so prize pools can share one "highest pay" order. */
function payRank(o: Opportunity): number {
  return o.payUnit === 'prize' ? o.pay / 12 : o.pay;
}

const COMPARATORS: Record<SortKey, (a: Opportunity, b: Opportunity) => number> = {
  deadline: (a, b) => daysLeft(a.closes) - daysLeft(b.closes),
  new: (a, b) => parseIso(b.posted).getTime() - parseIso(a.posted).getTime(),
  pay: (a, b) => payRank(b) - payRank(a),
};

export function applyBoard(all: readonly Opportunity[], s: BoardState): Opportunity[] {
  return all.filter((o) => matches(o, s)).sort(COMPARATORS[s.sort]);
}

export function countByKind(all: readonly Opportunity[]): Record<Kind, number> {
  return all.reduce<Record<Kind, number>>(
    (acc, o) => ({ ...acc, [o.kind]: acc[o.kind] + 1 }),
    { job: 0, internship: 0, hackathon: 0 },
  );
}

export const emptyState: Omit<BoardState, 'saved'> = {
  kind: 'all',
  q: '',
  city: '',
  modes: [],
  exps: [],
  minPay: 0,
  soonOnly: false,
  savedOnly: false,
  sort: 'deadline',
};
