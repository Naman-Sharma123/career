/**
 * Kaarya — domain model.
 * One board holds three kinds of opportunity. They share enough shape to sort
 * and filter together, which is the whole point of the product.
 */

export type Kind = 'job' | 'internship' | 'hackathon';

export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

/** What the listing asks of the applicant, not what the applicant has. */
export type ExperienceBand = 'none' | 'some' | 'mid';

/** `month` is a monthly stipend or salary; `prize` is a hackathon pool. */
export type PayUnit = 'month' | 'prize';

/** ISO date, `YYYY-MM-DD`. */
export type IsoDate = string;

export interface Opportunity {
  readonly id: string;
  readonly kind: Kind;
  readonly title: string;
  readonly org: string;
  /** Two letters shown in the listing tile when the org has no logo on file. */
  readonly initials: string;
  readonly city: string;
  readonly mode: WorkMode;
  readonly exp: ExperienceBand;
  readonly pay: number;
  readonly payUnit: PayUnit;
  readonly skills: readonly string[];
  readonly closes: IsoDate;
  readonly posted: IsoDate;
  readonly applicants: number;
  /** Internships only — how long the placement runs. */
  readonly duration?: string;
}

export type SortKey = 'deadline' | 'new' | 'pay';

export interface BoardFilters {
  /** `'all'` keeps every kind on the board. */
  kind: Kind | 'all';
  q: string;
  city: string;
  modes: WorkMode[];
  exps: ExperienceBand[];
  /** Monthly floor in rupees. Hackathons drop out once this is above zero. */
  minPay: number;
  soonOnly: boolean;
  savedOnly: boolean;
}

export interface BoardState extends BoardFilters {
  sort: SortKey;
  saved: string[];
}

/** Stages an application moves through, in order. */
export type Stage = 'applied' | 'review' | 'interview' | 'offer';

export interface Application {
  readonly opportunityId: string;
  readonly stage: Stage;
  readonly submittedOn: IsoDate;
  /** Set once the employer opens the application. */
  readonly lastViewedOn?: IsoDate;
  /** Interview slot, take-home due date, or offer deadline. */
  readonly nextActionOn?: IsoDate;
  readonly nextActionLabel?: string;
}
