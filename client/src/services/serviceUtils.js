/**
 * Shared helpers for in-memory mock services.
 * Uses globalThis.setTimeout so services stay safe outside browser globals.
 */

export function delay(ms = 100) {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms);
  });
}

export function createRequestId() {
  return `req_${Math.random().toString(36).slice(2, 8)}`;
}

export function createApiError(code, message, status, details = []) {
  const err = new Error(message);
  err.status = status;
  err.error = {
    code,
    message,
    details,
    requestId: createRequestId(),
  };
  return err;
}
