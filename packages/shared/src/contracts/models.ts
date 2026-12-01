/**
 * Response bodies of the HTTP API. These are design sources: the designer owns this file.
 * Every object is strict, so a field the server adds without a contract change fails the tests.
 */
import { z } from 'zod';
import {
  CHECKLIST_KINDS,
  CHECKLIST_STAGES,
  CLAIM_KINDS,
  DRAFT_TYPES,
  EXPERIENCE_LEVELS,
  ISSUE_ELIGIBILITY,
  JOURNEY_STATUSES,
  PR_STATUSES,
  REPORT_STATUSES,
  SOURCE_KINDS,
  TASK_BURDENS,
  TASK_TYPES,
} from '../constants';

/** ISO 8601 string as Postgres returns timestamptz (e.g. 2026-11-26T03:00:00+00:00). */
export const timestamp = z.string().min(1);
const nullableTimestamp = timestamp.nullable();

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

/** Body of every non-2xx response. */
export const apiErrorSchema = z.strictObject({
  error: z.strictObject({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

export const sourceLinkSchema = z.strictObject({
  source_id: z.number().int(),
  kind: z.enum(SOURCE_KINDS),
  url: z.string(),
  title: z.string().nullable(),
});
export type SourceLink = z.infer<typeof sourceLinkSchema>;

export const reasonSchema = z.strictObject({
  code: z.string(),
  /** Korean, human-readable. */
  message: z.string(),
  source_url: z.string().optional(),
});
export type Reason = z.infer<typeof reasonSchema>;

// ---------------------------------------------------------------------------
// F1~F2 Profile
// ---------------------------------------------------------------------------

export const profileSchema = z.strictObject({
  user_id: z.string().uuid(),
  github_id: z.number().int().nullable(),
  github_login: z.string().nullable(),
  stacks: z.array(z.string()),
  experience_level: z.enum(EXPERIENCE_LEVELS).nullable(),
  interested_task_types: z.array(z.enum(TASK_TYPES)),
  onboarding_confirmed_at: nullableTimestamp,
  analytics_consent: z.boolean(),
  public_inference_consent: z.boolean(),
});
export type Profile = z.infer<typeof profileSchema>;

export const stackSuggestionSchema = z.strictObject({
  stack: z.string(),
  evidence: z.array(z.strictObject({ repo: z.string(), url: z.string(), language: z.string() })),
});
export type StackSuggestion = z.infer<typeof stackSuggestionSchema>;

// ---------------------------------------------------------------------------
// F3~F4 Repositories and recommendations
// ---------------------------------------------------------------------------

export const repoSummarySchema = z.strictObject({
  id: z.number().int(),
  full_name: z.string(),
  html_url: z.string(),
  description: z.string().nullable(),
  primary_language: z.string().nullable(),
  stack_tags: z.array(z.string()),
  license_spdx: z.string().nullable(),
  approval_reason: z.string(),
  contributing_url: z.string().nullable(),
  signals: z.strictObject({
    last_commit_at: nullableTimestamp,
    last_maintainer_activity_at: nullableTimestamp,
    open_issues_count: z.number().int().nullable(),
  }),
  eligible_issue_count: z.number().int(),
  last_checked_at: nullableTimestamp,
});
export type RepoSummary = z.infer<typeof repoSummarySchema>;

export const issueRecommendationSchema = z.strictObject({
  id: z.number().int(),
  number: z.number().int(),
  title: z.string(),
  html_url: z.string(),
  labels: z.array(z.string()),
  task_type: z.enum(TASK_TYPES),
  burden: z.enum(TASK_BURDENS),
  burden_reasons: z.array(reasonSchema),
  reasons: z.array(reasonSchema),
  cautions: z.array(reasonSchema),
  signal_count: z.number().int(),
  github_updated_at: nullableTimestamp,
  last_checked_at: nullableTimestamp,
});
export type IssueRecommendation = z.infer<typeof issueRecommendationSchema>;

export const issueRecommendationListSchema = z.strictObject({
  repository_id: z.number().int(),
  rule_version: z.string(),
  items: z.array(issueRecommendationSchema),
  /** Counts of non-recommended issues by eligibility, so exclusions are not hidden. */
  excluded_count: z.number().int(),
  needs_review_count: z.number().int(),
  stale_count: z.number().int(),
  /** Set when the filter produced no results: suggestions for relaxing it. */
  empty_hint: z.string().nullable(),
  checked_at: nullableTimestamp,
});
export type IssueRecommendationList = z.infer<typeof issueRecommendationListSchema>;

// ---------------------------------------------------------------------------
// F6, F8~F9 Journeys, checklist, linked PRs
// ---------------------------------------------------------------------------

export const checklistItemSchema = z.strictObject({
  id: z.string().uuid(),
  position: z.number().int(),
  stage: z.enum(CHECKLIST_STAGES),
  kind: z.enum(CHECKLIST_KINDS),
  text: z.string(),
  command: z.string().nullable(),
  source_url: z.string().nullable(),
  completed_at: nullableTimestamp,
});
export type ChecklistItem = z.infer<typeof checklistItemSchema>;

export const linkedPrSchema = z.strictObject({
  id: z.string().uuid(),
  url: z.string(),
  number: z.number().int(),
  title: z.string().nullable(),
  status: z.enum(PR_STATUSES),
  status_changed_at: timestamp,
  merged_at: nullableTimestamp,
  last_success_at: timestamp,
  /** Present when the latest GitHub lookup failed. Status above is the last confirmed value. */
  fetch_error: z.string().nullable(),
});
export type LinkedPr = z.infer<typeof linkedPrSchema>;

export const journeySchema = z.strictObject({
  id: z.string().uuid(),
  status: z.enum(JOURNEY_STATUSES),
  issue: z.strictObject({
    id: z.number().int(),
    number: z.number().int(),
    title: z.string(),
    html_url: z.string(),
    eligibility: z.enum(ISSUE_ELIGIBILITY),
  }),
  repository: z.strictObject({ id: z.number().int(), full_name: z.string(), html_url: z.string() }),
  selected_at: timestamp,
  abandoned_at: nullableTimestamp,
  completed_at: nullableTimestamp,
  progress: z.strictObject({ completed: z.number().int(), total: z.number().int() }),
  checklist: z.array(checklistItemSchema),
  linked_pr: linkedPrSchema.nullable(),
  latest_report_id: z.string().uuid().nullable(),
});
export type Journey = z.infer<typeof journeySchema>;

// ---------------------------------------------------------------------------
// F5 Reports
// ---------------------------------------------------------------------------

export const reportItemSchema = z.strictObject({
  claim: z.string(),
  kind: z.enum(CLAIM_KINDS),
  sources: z.array(sourceLinkSchema),
});
export type ReportItem = z.infer<typeof reportItemSchema>;

export const reportResultSchema = z.strictObject({
  summary_items: z.array(reportItemSchema),
  related_work: z.array(z.strictObject({ claim: z.string(), sources: z.array(sourceLinkSchema) })),
  contributing_steps: z.array(
    z.strictObject({
      stage: z.enum(CHECKLIST_STAGES),
      text: z.string(),
      command: z.string().nullable(),
      sources: z.array(sourceLinkSchema),
    }),
  ),
  unknowns: z.array(z.string()),
  retrieval: z.strictObject({
    issue_comments_fetched: z.number().int(),
    issue_comments_total: z.number().int(),
    comments_middle_omitted: z.boolean(),
    chunks_used: z.number().int(),
    searched_scope: z.string(),
    checked_at: timestamp,
  }),
  dropped_items: z.number().int(),
});
export type ReportResult = z.infer<typeof reportResultSchema>;

export const reportSchema = z.strictObject({
  id: z.string().uuid(),
  issue_id: z.number().int(),
  status: z.enum(REPORT_STATUSES),
  result: reportResultSchema.nullable(),
  failure_reason: z.string().nullable(),
  /** When insufficient_evidence: which parts could not be supported. */
  insufficient_items: z.array(z.string()).nullable(),
  delayed: z.boolean(),
  created_at: timestamp,
  completed_at: nullableTimestamp,
});
export type Report = z.infer<typeof reportSchema>;

// ---------------------------------------------------------------------------
// F7 Drafts and review interpretation
// ---------------------------------------------------------------------------

export const draftSchema = z.strictObject({
  type: z.enum(DRAFT_TYPES),
  body: z.string(),
  sources: z.array(sourceLinkSchema),
  editable: z.literal(true),
  auto_posted: z.literal(false),
  notice: z.string(),
});
export type Draft = z.infer<typeof draftSchema>;

export const reviewInterpretationSchema = z.strictObject({
  pr_url: z.string(),
  items: z.array(
    z.strictObject({
      comment_url: z.string(),
      author_login: z.string().nullable(),
      original: z.string(),
      interpretation_ko: z.string(),
      unclear_points: z.array(z.string()),
    }),
  ),
  fetched_comments: z.number().int(),
  total_comments: z.number().int(),
});
export type ReviewInterpretation = z.infer<typeof reviewInterpretationSchema>;
