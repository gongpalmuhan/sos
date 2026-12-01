/** Structured outputs the AI models must return. Implementation detail, validated server-side. */
import { z } from 'zod';
import { CHECKLIST_STAGES, CLAIM_KINDS } from './constants';

// ---------------------------------------------------------------------------
// AI output contracts (validated server-side before anything is shown)
// ---------------------------------------------------------------------------

/** Source ids as given to the model: "S1", "S2", ... */
const sourceRef = z.string().regex(/^S\d{1,3}$/);

export const reportModelOutputSchema = z.object({
  summary_items: z
    .array(
      z.object({
        claim: z.string().min(1).max(600),
        kind: z.enum(CLAIM_KINDS),
        source_ids: z.array(sourceRef).max(6),
      }),
    )
    .max(12),
  related_work: z
    .array(
      z.object({
        claim: z.string().min(1).max(400),
        source_ids: z.array(sourceRef).min(1).max(4),
      }),
    )
    .max(8),
  contributing_steps: z
    .array(
      z.object({
        stage: z.enum(CHECKLIST_STAGES),
        text: z.string().min(1).max(300),
        /** Must appear verbatim in the cited source; otherwise dropped. */
        command: z.string().max(200).nullable(),
        source_ids: z.array(sourceRef).min(1).max(3),
      }),
    )
    .max(12),
  unknowns: z.array(z.string().min(1).max(300)).max(8),
});
export type ReportModelOutput = z.infer<typeof reportModelOutputSchema>;

export const draftModelOutputSchema = z.object({
  body: z.string().min(1).max(4000),
  source_ids: z.array(sourceRef).max(6),
});

export const reviewInterpretationModelOutputSchema = z.object({
  items: z
    .array(
      z.object({
        source_id: sourceRef,
        interpretation_ko: z.string().min(1).max(1200),
        unclear_points: z.array(z.string().max(300)).max(4),
      }),
    )
    .max(30),
});
