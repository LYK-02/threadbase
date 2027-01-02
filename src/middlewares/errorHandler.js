export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let statusCode = 500;
  let code = "INTERNAL_ERROR";
  let message = "Internal server error";
  let details;

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    code = "BAD_REQUEST";
    message = "Invalid JSON payload";
  } else if (err?.type === "entity.too.large") {
    statusCode = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "Request payload too large";
  } else if (err?.isOperational === true) {
    statusCode = err.statusCode || 500;
    code = err.code || "INTERNAL_ERROR";
    message = err.message;
    details = err.details;
  }

  if (statusCode >= 500) {
    console.error(`[${req.id}] ${statusCode} ${err?.stack || err?.message || err}`);
  }

  const error = { code, message };
  if (details !== undefined) error.details = details;
  if (req.id !== undefined) error.requestId = req.id;

  res.status(statusCode).json({ error });
}