/**
 * Request bodies and query strings of the HTTP API. Design source: the designer owns this file.
 */
import { z } from 'zod';
import {
  CLIENT_EVENT_NAMES,
  DRAFT_TYPES,
  EXPERIENCE_LEVELS,
  LIMITS,
  TASK_TYPES,
} from '../constants';

// ---------------------------------------------------------------------------
// Request bodies / queries
// ---------------------------------------------------------------------------

const stackTag = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9.+#-]{0,39}$/, 'invalid stack tag');

export const profileUpdateSchema = z
  .object({
    /** Must be true: the profile is never saved without explicit user confirmation (F2). */
    confirmed: z.literal(true),
    stacks: z.array(stackTag).min(1).max(LIMITS.maxStacks),
    experience_level: z.enum(EXPERIENCE_LEVELS),
    interested_task_types: z.array(z.enum(TASK_TYPES)).max(TASK_TYPES.length).default([]),
    analytics_consent: z.boolean().optional(),
    public_inference_consent: z.boolean().optional(),
  })
  .strict();
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

export const repoListQuerySchema = z.object({
  stack: z.string().optional(),
  language: z.string().optional(),
});

export const issueListQuerySchema = z.object({
  type: z.enum(TASK_TYPES).optional(),
  /** Ignore the saved profile stacks (e.g. for logged-out browsing). */
  any_stack: z.enum(['true', 'false']).optional(),
});

export const createJourneySchema = z.object({ issue_id: z.number().int().positive() }).strict();

export const patchJourneySchema = z
  .object({ action: z.literal('abandon'), reason: z.string().trim().max(200).optional() })
  .strict();

export const checklistPatchSchema = z
  .object({ item_id: z.string().uuid(), completed: z.boolean() })
  .strict();

export const createReportSchema = z.object({ journey_id: z.string().uuid() }).strict();

export const reportRatingSchema = z
  .object({
    useful: z.boolean(),
    error_reasons: z
      .array(z.enum(['wrong_fact', 'missing_context', 'bad_source', 'outdated', 'other']))
      .max(5)
      .default([]),
  })
  .strict();

export const createDraftSchema = z
  .object({
    journey_id: z.string().uuid(),
    type: z.enum(DRAFT_TYPES),
    /** User's own intent, any language. Not stored. */
    intent: z.string().trim().min(5).max(LIMITS.intentMaxChars),
  })
  .strict();

export const linkPrSchema = z.object({ url: z.string().trim().url().max(300) }).strict();

export const clientEventSchema = z
  .object({
    event_id: z.string().uuid(),
    name: z.enum(CLIENT_EVENT_NAMES),
    journey_id: z.string().uuid().optional(),
    repository_id: z.number().int().positive().optional(),
    report_id: z.string().uuid().optional(),
    draft_type: z.enum(DRAFT_TYPES).optional(),
  })
  .strict();
export type ClientEvent = z.infer<typeof clientEventSchema>;
