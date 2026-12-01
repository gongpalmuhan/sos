import { z } from 'zod';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type SuccessStatus = 200 | 201 | 202 | 204;

/**
 * One HTTP endpoint as designed. The server implements it, the tests check it against this.
 * - `path` uses `:name` for path parameters, matching `params`.
 * - `responses` lists every success status the endpoint may return and its body schema
 *   (`null` for no body). Errors always use `apiErrorSchema`; list their codes in `errors`.
 */
export interface Endpoint {
  method: HttpMethod;
  path: `/api/${string}`;
  auth: 'none' | 'optional' | 'required';
  summary: string;
  params?: z.ZodObject;
  query?: z.ZodType;
  body?: z.ZodType;
  responses: Partial<Record<SuccessStatus, z.ZodType | null>>;
  /** Error codes this endpoint returns on purpose, beyond the common ones (bad_request, unauthorized, internal_error). */
  errors?: readonly { status: number; code: string; when: string }[];
}

export const defineEndpoint = <const E extends Endpoint>(endpoint: E): E => endpoint;

/** Body type of a given success status of an endpoint. */
export type ResponseBody<E extends Endpoint, S extends keyof E['responses']> =
  E['responses'][S] extends z.ZodType ? z.infer<E['responses'][S]> : never;

/** Path parameters shared by many endpoints. */
export const intIdParams = z.object({ id: z.coerce.number().int().positive() });
export const uuidIdParams = z.object({ id: z.string().uuid() });
