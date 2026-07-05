/** Application error carrying an HTTP status. Mapped to JSON by the error middleware. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'error',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const NotFound = (msg = 'Not found') => new ApiError(404, msg, 'not_found');
export const Unauthorized = (msg = 'Unauthorized') => new ApiError(401, msg, 'unauthorized');
export const Forbidden = (msg = 'Forbidden') => new ApiError(403, msg, 'forbidden');
export const BadRequest = (msg = 'Bad request') => new ApiError(400, msg, 'bad_request');
