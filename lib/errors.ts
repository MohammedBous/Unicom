/**
 * lib/errors.ts
 *
 * Application error types.
 *
 * Typed errors allow callers to distinguish between recoverable conditions
 * (e.g. NotFoundError) and programming errors (e.g. unexpected throws).
 * They also prevent leaking internal error details to API responses.
 */

/** Base class for all application-level errors. */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

/** The requested resource does not exist. */
export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} with id "${id}" not found` : `${resource} not found`,
      "NOT_FOUND",
    );
    this.name = "NotFoundError";
  }
}

/** The caller is not authenticated. */
export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(message, "UNAUTHORIZED");
    this.name = "UnauthorizedError";
  }
}

/** The caller is authenticated but does not have the required permission. */
export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to perform this action") {
    super(message, "FORBIDDEN");
    this.name = "ForbiddenError";
  }
}

/** Input validation failed. */
export class ValidationError extends AppError {
  constructor(
    message: string,
    public readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

