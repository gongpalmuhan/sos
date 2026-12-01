
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "ai_runs": {
                  Row: {
                    "attempt": number,"cost_usd": number,"created_at": string,"error_code": string | null,"finished_at": string | null,"id": string,"idempotency_key": string | null,"input_tokens": number | null,"job_id": string | null,"kind": string,"latency_ms": number | null,"model": string | null,"output_tokens": number | null,"quota_kind": string | null,"reasoning_tokens": number | null,"status": Database["public"]['Enums']["run_status"],"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt"?: number,"cost_usd"?: number,"created_at"?: string,"error_code"?: string | null,"finished_at"?: string | null,"id"?: string,"idempotency_key"?: string | null,"input_tokens"?: number | null,"job_id"?: string | null,"kind": string,"latency_ms"?: number | null,"model"?: string | null,"output_tokens"?: number | null,"quota_kind"?: string | null,"reasoning_tokens"?: number | null,"status"?: Database["public"]['Enums']["run_status"],"user_id"?: string | null
                  }
                  Update: {
                    "attempt"?: number,"cost_usd"?: number,"created_at"?: string,"error_code"?: string | null,"finished_at"?: string | null,"id"?: string,"idempotency_key"?: string | null,"input_tokens"?: number | null,"job_id"?: string | null,"kind"?: string,"latency_ms"?: number | null,"model"?: string | null,"output_tokens"?: number | null,"quota_kind"?: string | null,"reasoning_tokens"?: number | null,"status"?: Database["public"]['Enums']["run_status"],"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"app_settings": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value": NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"checklist_items": {
                  Row: {
                    "command": string | null,"completed_at": string | null,"created_at": string,"id": string,"item_key": string,"journey_id": string,"kind": Database["public"]['Enums']["checklist_kind"],"position": number,"source_id": number | null,"source_url": string | null,"stage": Database["public"]['Enums']["checklist_stage"],"text": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "command"?: string | null,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"item_key": string,"journey_id": string,"kind": Database["public"]['Enums']["checklist_kind"],"position": number,"source_id"?: number | null,"source_url"?: string | null,"stage": Database["public"]['Enums']["checklist_stage"],"text": string,"user_id": string
                  }
                  Update: {
                    "command"?: string | null,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"item_key"?: string,"journey_id"?: string,"kind"?: Database["public"]['Enums']["checklist_kind"],"position"?: number,"source_id"?: number | null,"source_url"?: string | null,"stage"?: Database["public"]['Enums']["checklist_stage"],"text"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "checklist_items_journey_id_fkey"
      columns: ["journey_id"]
isOneToOne: false
      referencedRelation: "journeys"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "checklist_items_source_id_fkey"
      columns: ["source_id"]
isOneToOne: false
      referencedRelation: "source_documents"
      referencedColumns: ["id"]
    }
                  ]
                },"document_chunks": {
                  Row: {
                    "chunk_index": number,"content": string,"content_hash": string,"embedded_at": string | null,"embedding": string | null,"embedding_dimensions": number | null,"embedding_model": string | null,"fts": unknown,"id": number,"repository_id": number,"source_id": number,"truncated": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "chunk_index": number,"content": string,"content_hash": string,"embedded_at"?: string | null,"embedding"?: string | null,"embedding_dimensions"?: number | null,"embedding_model"?: string | null,"fts"?: never,"id"?: never,"repository_id": number,"source_id": number,"truncated"?: boolean
                  }
                  Update: {
                    "chunk_index"?: number,"content"?: string,"content_hash"?: string,"embedded_at"?: string | null,"embedding"?: string | null,"embedding_dimensions"?: number | null,"embedding_model"?: string | null,"fts"?: never,"id"?: never,"repository_id"?: number,"source_id"?: number,"truncated"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "document_chunks_repository_id_fkey"
      columns: ["repository_id"]
isOneToOne: false
      referencedRelation: "repositories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "document_chunks_source_id_fkey"
      columns: ["source_id"]
isOneToOne: false
      referencedRelation: "source_documents"
      referencedColumns: ["id"]
    }
                  ]
                },"issues": {
                  Row: {
                    "assignee_logins": (string)[],"author_login": string | null,"body_length": number,"burden": Database["public"]['Enums']["task_burden"],"burden_reasons": NonNullable<Json>,"comments_count": number,"created_at": string,"eligibility": Database["public"]['Enums']["issue_eligibility"],"exclusion_reasons": NonNullable<Json>,"github_created_at": string | null,"github_id": number,"github_updated_at": string | null,"html_url": string,"id": number,"labels": (string)[],"last_check_error": string | null,"last_checked_at": string | null,"last_maintainer_comment_at": string | null,"linked_open_prs": (number)[],"locked": boolean,"number": number,"operator_flags": NonNullable<Json>,"repository_id": number,"rule_version": string | null,"signal_count": number,"signals": NonNullable<Json>,"state": string,"task_type": Database["public"]['Enums']["task_type"],"title": string,"updated_at": string,"work_claim_signals": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "assignee_logins"?: (string)[],"author_login"?: string | null,"body_length"?: number,"burden"?: Database["public"]['Enums']["task_burden"],"burden_reasons"?: NonNullable<Json>,"comments_count"?: number,"created_at"?: string,"eligibility"?: Database["public"]['Enums']["issue_eligibility"],"exclusion_reasons"?: NonNullable<Json>,"github_created_at"?: string | null,"github_id": number,"github_updated_at"?: string | null,"html_url": string,"id"?: never,"labels"?: (string)[],"last_check_error"?: string | null,"last_checked_at"?: string | null,"last_maintainer_comment_at"?: string | null,"linked_open_prs"?: (number)[],"locked"?: boolean,"number": number,"operator_flags"?: NonNullable<Json>,"repository_id": number,"rule_version"?: string | null,"signal_count"?: number,"signals"?: NonNullable<Json>,"state": string,"task_type"?: Database["public"]['Enums']["task_type"],"title": string,"updated_at"?: string,"work_claim_signals"?: NonNullable<Json>
                  }
                  Update: {
                    "assignee_logins"?: (string)[],"author_login"?: string | null,"body_length"?: number,"burden"?: Database["public"]['Enums']["task_burden"],"burden_reasons"?: NonNullable<Json>,"comments_count"?: number,"created_at"?: string,"eligibility"?: Database["public"]['Enums']["issue_eligibility"],"exclusion_reasons"?: NonNullable<Json>,"github_created_at"?: string | null,"github_id"?: number,"github_updated_at"?: string | null,"html_url"?: string,"id"?: never,"labels"?: (string)[],"last_check_error"?: string | null,"last_checked_at"?: string | null,"last_maintainer_comment_at"?: string | null,"linked_open_prs"?: (number)[],"locked"?: boolean,"number"?: number,"operator_flags"?: NonNullable<Json>,"repository_id"?: number,"rule_version"?: string | null,"signal_count"?: number,"signals"?: NonNullable<Json>,"state"?: string,"task_type"?: Database["public"]['Enums']["task_type"],"title"?: string,"updated_at"?: string,"work_claim_signals"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "issues_repository_id_fkey"
      columns: ["repository_id"]
isOneToOne: false
      referencedRelation: "repositories"
      referencedColumns: ["id"]
    }
                  ]
                },"journeys": {
                  Row: {
                    "abandon_reason": string | null,"abandoned_at": string | null,"completed_at": string | null,"created_at": string,"id": string,"issue_id": number,"preparing_at": string | null,"repository_id": number,"rule_version": string | null,"selected_at": string,"status": Database["public"]['Enums']["journey_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "abandon_reason"?: string | null,"abandoned_at"?: string | null,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"issue_id": number,"preparing_at"?: string | null,"repository_id": number,"rule_version"?: string | null,"selected_at"?: string,"status"?: Database["public"]['Enums']["journey_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "abandon_reason"?: string | null,"abandoned_at"?: string | null,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"issue_id"?: number,"preparing_at"?: string | null,"repository_id"?: number,"rule_version"?: string | null,"selected_at"?: string,"status"?: Database["public"]['Enums']["journey_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "journeys_issue_id_fkey"
      columns: ["issue_id"]
isOneToOne: false
      referencedRelation: "issues"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "journeys_repository_id_fkey"
      columns: ["repository_id"]
isOneToOne: false
      referencedRelation: "repositories"
      referencedColumns: ["id"]
    }
                  ]
                },"linked_prs": {
                  Row: {
                    "author_github_id": number,"closed_at": string | null,"created_at": string,"fetch_error": string | null,"fetch_error_at": string | null,"github_pr_id": number,"github_repo_id": number,"id": string,"journey_id": string,"last_manual_refresh_at": string | null,"last_success_at": string,"merged_at": string | null,"number": number,"status": Database["public"]['Enums']["pr_status"],"status_changed_at": string,"status_version": number,"title": string | null,"url": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_github_id": number,"closed_at"?: string | null,"created_at"?: string,"fetch_error"?: string | null,"fetch_error_at"?: string | null,"github_pr_id": number,"github_repo_id": number,"id"?: string,"journey_id": string,"last_manual_refresh_at"?: string | null,"last_success_at"?: string,"merged_at"?: string | null,"number": number,"status": Database["public"]['Enums']["pr_status"],"status_changed_at"?: string,"status_version"?: number,"title"?: string | null,"url": string,"user_id": string
                  }
                  Update: {
                    "author_github_id"?: number,"closed_at"?: string | null,"created_at"?: string,"fetch_error"?: string | null,"fetch_error_at"?: string | null,"github_pr_id"?: number,"github_repo_id"?: number,"id"?: string,"journey_id"?: string,"last_manual_refresh_at"?: string | null,"last_success_at"?: string,"merged_at"?: string | null,"number"?: number,"status"?: Database["public"]['Enums']["pr_status"],"status_changed_at"?: string,"status_version"?: number,"title"?: string | null,"url"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "linked_prs_journey_id_fkey"
      columns: ["journey_id"]
isOneToOne: false
      referencedRelation: "journeys"
      referencedColumns: ["id"]
    }
                  ]
                },"product_events": {
                  Row: {
                    "dedupe_key": string | null,"event_id": string,"event_name": string,"id": string,"issue_id": number | null,"journey_id": string | null,"occurred_at": string,"properties": NonNullable<Json>,"repository_id": number | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "dedupe_key"?: string | null,"event_id": string,"event_name": string,"id"?: string,"issue_id"?: number | null,"journey_id"?: string | null,"occurred_at"?: string,"properties"?: NonNullable<Json>,"repository_id"?: number | null,"user_id"?: string | null
                  }
                  Update: {
                    "dedupe_key"?: string | null,"event_id"?: string,"event_name"?: string,"id"?: string,"issue_id"?: number | null,"journey_id"?: string | null,"occurred_at"?: string,"properties"?: NonNullable<Json>,"repository_id"?: number | null,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_events_journey_id_fkey"
      columns: ["journey_id"]
isOneToOne: false
      referencedRelation: "journeys"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "analytics_consent": boolean,"analytics_consent_at": string | null,"consent_version": string | null,"created_at": string,"deletion_requested_at": string | null,"experience_level": Database["public"]['Enums']["experience_level"] | null,"github_id": number | null,"github_login": string | null,"interested_task_types": (Database["public"]['Enums']["task_type"])[],"onboarding_confirmed_at": string | null,"public_inference_consent": boolean,"public_inference_consent_at": string | null,"stacks": (string)[],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "analytics_consent"?: boolean,"analytics_consent_at"?: string | null,"consent_version"?: string | null,"created_at"?: string,"deletion_requested_at"?: string | null,"experience_level"?: Database["public"]['Enums']["experience_level"] | null,"github_id"?: number | null,"github_login"?: string | null,"interested_task_types"?: (Database["public"]['Enums']["task_type"])[],"onboarding_confirmed_at"?: string | null,"public_inference_consent"?: boolean,"public_inference_consent_at"?: string | null,"stacks"?: (string)[],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "analytics_consent"?: boolean,"analytics_consent_at"?: string | null,"consent_version"?: string | null,"created_at"?: string,"deletion_requested_at"?: string | null,"experience_level"?: Database["public"]['Enums']["experience_level"] | null,"github_id"?: number | null,"github_login"?: string | null,"interested_task_types"?: (Database["public"]['Enums']["task_type"])[],"onboarding_confirmed_at"?: string | null,"public_inference_consent"?: boolean,"public_inference_consent_at"?: string | null,"stacks"?: (string)[],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reports": {
                  Row: {
                    "cache_key": string,"completed_at": string | null,"created_at": string,"failure_reason": string | null,"id": string,"insufficient_items": Json | null,"issue_id": number,"job_started_at": string | null,"last_viewed_at": string | null,"model": string | null,"prompt_version": string,"requested_by": string | null,"result": Json | null,"retrieval_scope": Json | null,"schema_version": string,"source_hashes": NonNullable<Json>,"status": Database["public"]['Enums']["report_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cache_key": string,"completed_at"?: string | null,"created_at"?: string,"failure_reason"?: string | null,"id"?: string,"insufficient_items"?: Json | null,"issue_id": number,"job_started_at"?: string | null,"last_viewed_at"?: string | null,"model"?: string | null,"prompt_version": string,"requested_by"?: string | null,"result"?: Json | null,"retrieval_scope"?: Json | null,"schema_version": string,"source_hashes"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["report_status"],"updated_at"?: string
                  }
                  Update: {
                    "cache_key"?: string,"completed_at"?: string | null,"created_at"?: string,"failure_reason"?: string | null,"id"?: string,"insufficient_items"?: Json | null,"issue_id"?: number,"job_started_at"?: string | null,"last_viewed_at"?: string | null,"model"?: string | null,"prompt_version"?: string,"requested_by"?: string | null,"result"?: Json | null,"retrieval_scope"?: Json | null,"schema_version"?: string,"source_hashes"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["report_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reports_issue_id_fkey"
      columns: ["issue_id"]
isOneToOne: false
      referencedRelation: "issues"
      referencedColumns: ["id"]
    }
                  ]
                },"repositories": {
                  Row: {
                    "approval_reason": string | null,"approved_at": string | null,"approved_by": string | null,"archived": boolean,"contributing_url": string | null,"created_at": string,"curation_checks": NonNullable<Json>,"default_branch": string | null,"description": string | null,"disabled": boolean,"github_id": number,"html_url": string,"id": number,"is_public": boolean,"issues_synced_at": string | null,"label_config": NonNullable<Json>,"last_commit_at": string | null,"last_maintainer_activity_at": string | null,"last_sync_error": string | null,"last_synced_at": string | null,"license_spdx": string | null,"name": string,"open_issues_count": number | null,"owner": string,"primary_language": string | null,"stack_tags": (string)[],"stars": number | null,"status": Database["public"]['Enums']["repo_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approval_reason"?: string | null,"approved_at"?: string | null,"approved_by"?: string | null,"archived"?: boolean,"contributing_url"?: string | null,"created_at"?: string,"curation_checks"?: NonNullable<Json>,"default_branch"?: string | null,"description"?: string | null,"disabled"?: boolean,"github_id": number,"html_url": string,"id"?: never,"is_public"?: boolean,"issues_synced_at"?: string | null,"label_config"?: NonNullable<Json>,"last_commit_at"?: string | null,"last_maintainer_activity_at"?: string | null,"last_sync_error"?: string | null,"last_synced_at"?: string | null,"license_spdx"?: string | null,"name": string,"open_issues_count"?: number | null,"owner": string,"primary_language"?: string | null,"stack_tags"?: (string)[],"stars"?: number | null,"status"?: Database["public"]['Enums']["repo_status"],"updated_at"?: string
                  }
                  Update: {
                    "approval_reason"?: string | null,"approved_at"?: string | null,"approved_by"?: string | null,"archived"?: boolean,"contributing_url"?: string | null,"created_at"?: string,"curation_checks"?: NonNullable<Json>,"default_branch"?: string | null,"description"?: string | null,"disabled"?: boolean,"github_id"?: number,"html_url"?: string,"id"?: never,"is_public"?: boolean,"issues_synced_at"?: string | null,"label_config"?: NonNullable<Json>,"last_commit_at"?: string | null,"last_maintainer_activity_at"?: string | null,"last_sync_error"?: string | null,"last_synced_at"?: string | null,"license_spdx"?: string | null,"name"?: string,"open_issues_count"?: number | null,"owner"?: string,"primary_language"?: string | null,"stack_tags"?: (string)[],"stars"?: number | null,"status"?: Database["public"]['Enums']["repo_status"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"source_documents": {
                  Row: {
                    "author_association": string | null,"author_login": string | null,"commit_sha": string | null,"content": string,"content_hash": string,"fetched_at": string,"github_created_at": string | null,"github_ref": string,"github_updated_at": string | null,"id": number,"issue_id": number | null,"kind": Database["public"]['Enums']["source_kind"],"last_referenced_at": string | null,"repository_id": number,"title": string | null,"truncated": boolean,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_association"?: string | null,"author_login"?: string | null,"commit_sha"?: string | null,"content": string,"content_hash": string,"fetched_at"?: string,"github_created_at"?: string | null,"github_ref": string,"github_updated_at"?: string | null,"id"?: never,"issue_id"?: number | null,"kind": Database["public"]['Enums']["source_kind"],"last_referenced_at"?: string | null,"repository_id": number,"title"?: string | null,"truncated"?: boolean,"url": string
                  }
                  Update: {
                    "author_association"?: string | null,"author_login"?: string | null,"commit_sha"?: string | null,"content"?: string,"content_hash"?: string,"fetched_at"?: string,"github_created_at"?: string | null,"github_ref"?: string,"github_updated_at"?: string | null,"id"?: never,"issue_id"?: number | null,"kind"?: Database["public"]['Enums']["source_kind"],"last_referenced_at"?: string | null,"repository_id"?: number,"title"?: string | null,"truncated"?: boolean,"url"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "source_documents_issue_id_fkey"
      columns: ["issue_id"]
isOneToOne: false
      referencedRelation: "issues"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "source_documents_repository_id_fkey"
      columns: ["repository_id"]
isOneToOne: false
      referencedRelation: "repositories"
      referencedColumns: ["id"]
    }
                  ]
                },"sync_runs": {
                  Row: {
                    "attempt": number,"error_code": string | null,"finished_at": string | null,"id": string,"idempotency_key": string | null,"job_id": string | null,"kind": string,"started_at": string,"stats": NonNullable<Json>,"status": Database["public"]['Enums']["run_status"],"target": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt"?: number,"error_code"?: string | null,"finished_at"?: string | null,"id"?: string,"idempotency_key"?: string | null,"job_id"?: string | null,"kind": string,"started_at"?: string,"stats"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["run_status"],"target"?: string | null
                  }
                  Update: {
                    "attempt"?: number,"error_code"?: string | null,"finished_at"?: string | null,"id"?: string,"idempotency_key"?: string | null,"job_id"?: string | null,"kind"?: string,"started_at"?: string,"stats"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["run_status"],"target"?: string | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "abandon_journey":
{ Args: { "p_journey_id": string,"p_reason": string,"p_user_id": string }; Returns: Json
                           },
"apply_pr_status":
{ Args: { "p_closed_at": string,"p_linked_pr_id": string,"p_manual"?: boolean,"p_merged_at": string,"p_status": Database["public"]['Enums']["pr_status"],"p_title": string }; Returns: Json
                           },
"create_journey":
{ Args: { "p_checklist": Json,"p_issue_id": number,"p_rule_version": string,"p_user_id": string }; Returns: Json
                           },
"hybrid_search_chunks":
{ Args: { "p_candidates"?: number,"p_match_count"?: number,"p_query_embedding": string,"p_query_text": string,"p_repository_id": number,"p_rrf_k"?: number }; Returns: {
              "chunk_id": number,"content": string,"score": number,"source_id": number
            }[]
                           },
"journey_status_for_pr":
{ Args: { "p_status": Database["public"]['Enums']["pr_status"] }; Returns: Database["public"]['Enums']["journey_status"]
                           },
"link_pr":
{ Args: { "p_journey_id": string,"p_pr": Json,"p_user_id": string }; Returns: Json
                           },
"record_event":
{ Args: { "p_dedupe_key"?: string,"p_event_id"?: string,"p_event_name": string,"p_issue_id"?: number,"p_journey_id"?: string,"p_properties"?: Json,"p_repository_id"?: number,"p_user_id": string }; Returns: boolean
                           },
"record_pr_fetch_error":
{ Args: { "p_error": string,"p_linked_pr_id": string,"p_manual"?: boolean }; Returns: undefined
                           },
"set_checklist_item":
{ Args: { "p_completed": boolean,"p_item_id": string,"p_journey_id": string,"p_user_id": string }; Returns: Json
                           }
          }
          Enums: {
            "checklist_kind": "general"|"repo_rule","checklist_stage": "env"|"work"|"test"|"pre_pr","experience_level": "none"|"pr_only"|"merged","issue_eligibility": "eligible"|"excluded"|"needs_review","journey_status": "selected"|"preparing"|"pr_linked"|"merged"|"closed_without_merge"|"abandoned","pr_status": "open"|"merged"|"closed_without_merge","repo_status": "candidate"|"approved"|"rejected"|"retired","report_status": "queued"|"running"|"ready"|"insufficient_evidence"|"failed","run_status": "running"|"succeeded"|"failed","source_kind": "issue"|"closed_issue"|"pull_request"|"comment"|"review_comment"|"contributing"|"readme","task_burden": "low_prerequisites"|"needs_confirmation"|"advanced","task_type": "docs"|"test"|"bug"|"feature"|"unknown"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "checklist_kind": ["general", "repo_rule"],"checklist_stage": ["env", "work", "test", "pre_pr"],"experience_level": ["none", "pr_only", "merged"],"issue_eligibility": ["eligible", "excluded", "needs_review"],"journey_status": ["selected", "preparing", "pr_linked", "merged", "closed_without_merge", "abandoned"],"pr_status": ["open", "merged", "closed_without_merge"],"repo_status": ["candidate", "approved", "rejected", "retired"],"report_status": ["queued", "running", "ready", "insufficient_evidence", "failed"],"run_status": ["running", "succeeded", "failed"],"source_kind": ["issue", "closed_issue", "pull_request", "comment", "review_comment", "contributing", "readme"],"task_burden": ["low_prerequisites", "needs_confirmation", "advanced"],"task_type": ["docs", "test", "bug", "feature", "unknown"]
          }
        }
} as const
