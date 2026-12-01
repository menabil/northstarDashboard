function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;
  const isValidationError = error.name === "ValidationError" || error.name === "CastError";
  const status = error.status || (isValidationError ? 400 : 500);
  if (status >= 500) console.error(error);
  const message = status >= 500
    ? "Something went wrong. Please try again."
    : isValidationError
      ? "The submitted data is invalid."
      : error.message;
  return res.status(status).json({ message });
}

module.exports = errorHandler;
