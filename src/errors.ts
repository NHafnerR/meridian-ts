import type { MeridianErrorBody } from "./types.js";

/** Base error for all Meridian SDK errors. */
export class MeridianError extends Error {
  constructor(message: string, public readonly statusCode?: number) {
    super(message);
    this.name = "MeridianError";
  }
}

/** Thrown when the API returns an error response. */
export class MeridianApiError extends MeridianError {
  public readonly body?: MeridianErrorBody;

  constructor(message: string, statusCode: number, body?: MeridianErrorBody) {
    super(message, statusCode);
    this.name = "MeridianApiError";
    this.body = body;
  }
}

/** Thrown when authentication fails (401). */
export class MeridianAuthError extends MeridianApiError {
  constructor(message = "Unauthorized – check your API key") {
    super(message, 401);
    this.name = "MeridianAuthError";
  }
}

/** Thrown when rate-limited (429). */
export class MeridianRateLimitError extends MeridianApiError {
  constructor(message = "Rate limit exceeded") {
    super(message, 429);
    this.name = "MeridianRateLimitError";
  }
}
