/**
 * Row shapes for the columns services read, derived from the generated DB types: a renamed or
 * removed column is a compile error here. jsonb columns are `Json` in the generated types, so
 * only those get a concrete shape below — keep them in step with what the code writes.
 */
import type { Reason } from '@sos/shared';
import type { Tables } from '@/lib/database.types';
import type { IssueSignals, LabelConfig, OperatorFlags } from '@/domain/recommendation';

/** Pick columns of a table and give jsonb columns their real shape. */
type RowOf<T, K extends keyof T, Json extends Partial<Record<K, unknown>> = Record<never, never>> = Omit<Pick<T, K>, keyof Json> & Json;

export type RepositoryRow = RowOf<
  Tables<'repositories'>,
  | 'id' | 'github_id' | 'owner' | 'name' | 'html_url' | 'description' | 'primary_language' | 'stack_tags'
  | 'license_spdx' | 'default_branch' | 'status' | 'approval_reason' | 'contributing_url' | 'label_config'
  | 'last_commit_at' | 'last_maintainer_activity_at' | 'open_issues_count' | 'last_synced_at' | 'issues_synced_at',
  { label_config: LabelConfig }
>;

export type IssueRow = RowOf<
  Tables<'issues'>,
  | 'id' | 'github_id' | 'repository_id' | 'number' | 'title' | 'html_url' | 'state' | 'labels' | 'eligibility'
  | 'exclusion_reasons' | 'signals' | 'signal_count' | 'task_type' | 'burden' | 'burden_reasons'
  | 'work_claim_signals' | 'operator_flags' | 'last_maintainer_comment_at' | 'comments_count' | 'rule_version'
  | 'github_updated_at' | 'last_checked_at' | 'last_check_error',
  {
    exclusion_reasons: Reason[];
    signals: Partial<IssueSignals>;
    burden_reasons: Reason[];
    work_claim_signals: Reason[];
    operator_flags: OperatorFlags;
  }
>;

export type SourceDocumentRow = RowOf<
  Tables<'source_documents'>,
  | 'id' | 'repository_id' | 'issue_id' | 'kind' | 'github_ref' | 'url' | 'title' | 'content' | 'content_hash'
  | 'truncated' | 'fetched_at'
>;

export type JourneyRow = RowOf<
  Tables<'journeys'>,
  'id' | 'user_id' | 'issue_id' | 'repository_id' | 'status' | 'selected_at' | 'abandoned_at' | 'completed_at'
>;

export type LinkedPrRow = RowOf<
  Tables<'linked_prs'>,
  | 'id' | 'journey_id' | 'user_id' | 'github_pr_id' | 'github_repo_id' | 'number' | 'url' | 'title' | 'status'
  | 'status_changed_at' | 'merged_at' | 'fetch_error' | 'last_success_at' | 'last_manual_refresh_at'
>;

export type ReportRow = RowOf<
  Tables<'reports'>,
  | 'id' | 'issue_id' | 'cache_key' | 'status' | 'result' | 'failure_reason' | 'insufficient_items' | 'created_at'
  | 'job_started_at' | 'completed_at' | 'requested_by',
  { result: unknown; insufficient_items: string[] | null }
>;

/** jsonb read boundary: the generated types say `Json` for jsonb columns; the RowOf types above give them their shape. */
export function asRows<R>(data: readonly object[] | null): R[] {
  return (data ?? []) as unknown as R[];
}

/** Single-row version of `asRows`, for rows whose jsonb columns have a shape above. */
export function asRow<R>(data: object): R {
  return data as unknown as R;
}
