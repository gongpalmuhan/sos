/**
 * The HTTP API as designed: one entry per method + path. Design source: the designer owns this file.
 * The server's routes must match it (tests/contracts.test.ts checks both directions), and every
 * JSON response is checked against `responses` in development and tests.
 *
 * Not listed on purpose: GET /api/auth/callback (OAuth redirect) and /api/inngest (Inngest protocol).
 */
import { z } from 'zod';
import { defineEndpoint, intIdParams, uuidIdParams } from './define';
import {
  draftSchema,
  issueRecommendationListSchema,
  journeySchema,
  linkedPrSchema,
  profileSchema,
  reasonSchema,
  repoSummarySchema,
  reportSchema,
  reviewInterpretationSchema,
  stackSuggestionSchema,
  timestamp,
} from './models';
import {
  checklistPatchSchema,
  clientEventSchema,
  createDraftSchema,
  createJourneySchema,
  createReportSchema,
  issueListQuerySchema,
  linkPrSchema,
  patchJourneySchema,
  profileUpdateSchema,
  repoListQuerySchema,
  reportRatingSchema,
} from './requests';

const GENERATION_ERRORS = [
  { status: 503, code: 'generation_paused', when: '운영자가 AI 생성을 중단함' },
  { status: 503, code: 'budget_exhausted', when: '월 AI 예산 소진' },
] as const;

const journeyCreated = z.strictObject({
  journey: journeySchema,
  created: z.boolean(),
  warnings: z.array(reasonSchema),
});
const prLinked = z.strictObject({ linked_pr: linkedPrSchema, created: z.boolean() });
const reportRequested = z.strictObject({ report: reportSchema, reused: z.boolean() });
const recorded = z.strictObject({ recorded: z.boolean() });

export const api = {
  health: defineEndpoint({
    method: 'GET',
    path: '/api/health',
    auth: 'none',
    summary: '앱 프로세스 응답 확인. 외부 서비스 연결은 확인하지 않음',
    responses: { 200: z.strictObject({ ok: z.literal(true), service: z.string(), time: timestamp }) },
  }),

  signOut: defineEndpoint({
    method: 'POST',
    path: '/api/auth/signout',
    auth: 'required',
    summary: 'F1 로그아웃(현재 세션만)',
    responses: { 200: z.strictObject({ signed_out: z.literal(true) }) },
  }),

  getProfile: defineEndpoint({
    method: 'GET',
    path: '/api/profile',
    auth: 'required',
    summary: 'F2 내 프로필',
    responses: { 200: profileSchema },
    errors: [{ status: 404, code: 'not_found', when: '프로필 행이 없음' }],
  }),

  updateProfile: defineEndpoint({
    method: 'PUT',
    path: '/api/profile',
    auth: 'required',
    summary: 'F2 스택·경험·관심 유형·동의 저장. confirmed: true 없이는 저장하지 않음',
    body: profileUpdateSchema,
    responses: { 200: profileSchema },
  }),

  stackSuggestions: defineEndpoint({
    method: 'GET',
    path: '/api/profile/stack-suggestions',
    auth: 'required',
    summary: 'F2 공개 저장소 언어 기반 스택 후보와 근거. 공개 추론 동의 시에만, 저장하지 않음',
    responses: { 200: z.strictObject({ items: z.array(stackSuggestionSchema), saved: z.literal(false) }) },
    errors: [
      { status: 403, code: 'forbidden', when: '공개 추론에 동의하지 않음' },
      { status: 503, code: 'no_github_login', when: 'GitHub 로그인 이름을 알 수 없음' },
    ],
  }),

  listRepos: defineEndpoint({
    method: 'GET',
    path: '/api/repos',
    auth: 'none',
    summary: 'F3 승인 저장소 목록. stack(쉼표 구분)·language 필터',
    query: repoListQuerySchema,
    responses: {
      200: z.strictObject({
        items: z.array(repoSummarySchema),
        total_approved: z.number().int(),
        empty_hint: z.string().nullable(),
      }),
    },
  }),

  getRepo: defineEndpoint({
    method: 'GET',
    path: '/api/repos/:id',
    auth: 'none',
    summary: 'F3 저장소 상세(채택 이유·원문 신호·확인 시각)',
    params: intIdParams,
    responses: { 200: repoSummarySchema },
    errors: [{ status: 404, code: 'not_found', when: '없거나 승인되지 않은 저장소' }],
  }),

  recommendIssues: defineEndpoint({
    method: 'GET',
    path: '/api/repos/:id/issues',
    auth: 'optional',
    summary: 'F4 규칙 기반 추천 최대 5개. 로그인하면 저장한 스택으로 거름(any_stack=true면 무시)',
    params: intIdParams,
    query: issueListQuerySchema,
    responses: { 200: issueRecommendationListSchema },
    errors: [{ status: 404, code: 'not_found', when: '없거나 승인되지 않은 저장소' }],
  }),

  listJourneys: defineEndpoint({
    method: 'GET',
    path: '/api/journeys',
    auth: 'required',
    summary: 'F9 내 여정 목록(최근 50개)',
    responses: { 200: z.strictObject({ items: z.array(journeySchema) }) },
  }),

  createJourney: defineEndpoint({
    method: 'POST',
    path: '/api/journeys',
    auth: 'required',
    summary: 'F9 서버 재검사 후 여정 생성. 같은 이슈의 활성 여정이 있으면 그것을 돌려줌(멱등)',
    body: createJourneySchema,
    responses: { 201: journeyCreated, 200: journeyCreated },
    errors: [
      { status: 404, code: 'not_found', when: '없는 이슈 또는 승인되지 않은 저장소의 이슈' },
      { status: 409, code: 'issue_not_recommendable', when: '추천 규칙상 제외된 이슈' },
      { status: 503, code: 'issue_unverifiable', when: '이슈 최신 상태를 GitHub에서 확인하지 못함' },
    ],
  }),

  getJourney: defineEndpoint({
    method: 'GET',
    path: '/api/journeys/:id',
    auth: 'required',
    summary: 'F9 여정 상세(체크리스트·연결 PR·진행도)',
    params: uuidIdParams,
    responses: { 200: journeySchema },
    errors: [{ status: 404, code: 'not_found', when: '없거나 다른 사용자의 여정' }],
  }),

  abandonJourney: defineEndpoint({
    method: 'PATCH',
    path: '/api/journeys/:id',
    auth: 'required',
    summary: 'F9 여정 중단(선택·준비 단계에서만)',
    params: uuidIdParams,
    body: patchJourneySchema,
    responses: { 200: journeySchema },
    errors: [
      { status: 404, code: 'not_found', when: '없거나 다른 사용자의 여정' },
      { status: 409, code: 'invalid_transition', when: 'PR 연결 이후 단계' },
    ],
  }),

  setChecklistItem: defineEndpoint({
    method: 'PATCH',
    path: '/api/journeys/:id/checklist',
    auth: 'required',
    summary: 'F6 체크리스트 항목 완료·취소',
    params: uuidIdParams,
    body: checklistPatchSchema,
    responses: { 200: journeySchema },
    errors: [
      { status: 404, code: 'not_found', when: '없는 여정 또는 항목' },
      { status: 409, code: 'journey_abandoned', when: '중단한 여정' },
    ],
  }),

  linkPr: defineEndpoint({
    method: 'POST',
    path: '/api/journeys/:id/pr',
    auth: 'required',
    summary: 'F8 본인이 작성한, 같은 저장소의 공개 PR 연결(멱등)',
    params: uuidIdParams,
    body: linkPrSchema,
    responses: { 201: prLinked, 200: prLinked },
    errors: [
      { status: 400, code: 'bad_request', when: 'GitHub PR URL 형식이 아님' },
      { status: 403, code: 'forbidden', when: '작성자가 본인이 아니거나 다른 저장소의 PR' },
      { status: 404, code: 'not_found', when: '없는 여정 또는 공개되지 않은 PR' },
      { status: 409, code: 'journey_abandoned', when: '중단한 여정' },
      { status: 409, code: 'pr_linked_to_other_journey', when: '다른 여정에 연결된 PR' },
      { status: 409, code: 'journey_already_has_pr', when: '이미 다른 PR이 연결된 여정' },
      { status: 429, code: 'github_rate_limited', when: 'GitHub 조회 한도' },
      { status: 503, code: 'github_unavailable', when: 'GitHub 조회 실패' },
    ],
  }),

  requestReport: defineEndpoint({
    method: 'POST',
    path: '/api/reports',
    auth: 'required',
    summary: 'F5 리포트 요청. 캐시가 있으면 200으로 재사용, 없으면 잡 접수 후 202',
    body: createReportSchema,
    responses: { 202: reportRequested, 200: reportRequested },
    errors: [
      { status: 404, code: 'not_found', when: '없거나 다른 사용자의 여정' },
      { status: 409, code: 'journey_abandoned', when: '중단한 여정' },
      { status: 409, code: 'issue_unavailable', when: 'GitHub에서 이슈를 조회할 수 없음' },
      { status: 429, code: 'report_in_progress', when: '이미 생성 중인 리포트가 있음' },
      { status: 429, code: 'report_quota_exceeded', when: '하루 리포트 한도 초과' },
      { status: 503, code: 'enqueue_failed', when: '잡 접수 실패' },
      ...GENERATION_ERRORS,
    ],
  }),

  getReport: defineEndpoint({
    method: 'GET',
    path: '/api/reports/:id',
    auth: 'required',
    summary: 'F5 리포트 상태와 검증된 결과. 120초 넘게 대기 중이면 delayed: true',
    params: uuidIdParams,
    responses: { 200: reportSchema },
    errors: [{ status: 404, code: 'not_found', when: '없는 리포트' }],
  }),

  rateReport: defineEndpoint({
    method: 'POST',
    path: '/api/reports/:id/rating',
    auth: 'required',
    summary: 'F5 리포트 유용성·오류 사유 평가(같은 사용자는 1회)',
    params: uuidIdParams,
    body: reportRatingSchema,
    responses: { 200: recorded },
    errors: [{ status: 404, code: 'not_found', when: '없는 리포트' }],
  }),

  createDraft: defineEndpoint({
    method: 'POST',
    path: '/api/drafts',
    auth: 'required',
    summary: 'F7 첫 댓글·PR 설명 영어 초안. 게시하지 않고 저장하지 않음',
    body: createDraftSchema,
    responses: { 200: draftSchema.extend({ issue_warnings: z.array(reasonSchema) }) },
    errors: [
      { status: 404, code: 'not_found', when: '없거나 다른 사용자의 여정' },
      { status: 409, code: 'journey_abandoned', when: '중단한 여정' },
      { status: 429, code: 'assist_quota_exceeded', when: '하루 초안·번역 한도 초과' },
      { status: 503, code: 'draft_failed', when: '검증을 통과한 초안을 만들지 못함' },
      ...GENERATION_ERRORS,
    ],
  }),

  refreshPr: defineEndpoint({
    method: 'POST',
    path: '/api/prs/:id/refresh',
    auth: 'required',
    summary: 'F8 연결 PR 상태 새로고침(60초에 1회)',
    params: uuidIdParams,
    responses: { 200: linkedPrSchema },
    errors: [
      { status: 404, code: 'not_found', when: '없거나 다른 사용자의 연결 PR' },
      { status: 429, code: 'refresh_too_soon', when: '60초 안에 다시 요청' },
    ],
  }),

  interpretReviews: defineEndpoint({
    method: 'POST',
    path: '/api/prs/:id/review-interpretations',
    auth: 'required',
    summary: 'F7 리뷰 코멘트 한국어 해석과 원문 링크. 저장하지 않음',
    params: uuidIdParams,
    responses: { 200: reviewInterpretationSchema },
    errors: [
      { status: 404, code: 'not_found', when: '없거나 다른 사용자의 연결 PR' },
      { status: 429, code: 'assist_quota_exceeded', when: '하루 초안·번역 한도 초과' },
      { status: 503, code: 'interpretation_failed', when: '해석을 만들지 못함' },
      ...GENERATION_ERRORS,
    ],
  }),

  recordEvent: defineEndpoint({
    method: 'POST',
    path: '/api/events',
    auth: 'required',
    summary: '클라이언트가 보낼 수 있는 제품 이벤트 기록(event_id로 멱등)',
    body: clientEventSchema,
    responses: { 202: recorded },
    errors: [{ status: 404, code: 'not_found', when: '참조한 저장소·리포트가 없음' }],
  }),

  deleteAccount: defineEndpoint({
    method: 'DELETE',
    path: '/api/account',
    auth: 'required',
    summary: '계정 삭제 접수와 세션 종료. 실제 삭제는 잡이 7일 안에 처리',
    responses: { 202: z.strictObject({ accepted: z.literal(true), deadline_days: z.literal(7) }) },
  }),
} as const;

export type Api = typeof api;
export type EndpointName = keyof Api;
