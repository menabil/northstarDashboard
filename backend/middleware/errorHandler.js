function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;
  const status = error.status || (error.name === "ValidationError" ? 400 : 500);
  if (status >= 500) console.error(error.message);
  return res.status(status).json({
    message: status === 500 ? "Something went wrong. Please try again." : error.message,
  });
}

module.exports = errorHandler;
