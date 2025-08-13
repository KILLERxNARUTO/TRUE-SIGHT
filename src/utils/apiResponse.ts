export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
  error?: { code: string; details?: unknown };
};

export function ok<T>(data: T, message?: string): ApiResponse<T> {
  return { success: true, data, message };
}

export function created<T>(data: T, message?: string): ApiResponse<T> {
  return { success: true, data, message };
}

export function fail(message: string, code = 'BAD_REQUEST', details?: unknown): ApiResponse<null> {
  return { success: false, message, error: { code, details } };
}

export function notFound(message = 'Not found') {
  return fail(message, 'NOT_FOUND');
}

export function unauthorized(message = 'Unauthorized') {
  return fail(message, 'UNAUTHORIZED');
}

export function forbidden(message = 'Forbidden') {
  return fail(message, 'FORBIDDEN');
}