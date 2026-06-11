function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;

  // For production, avoid leaking stack traces
  const response = {
    message: err.message || 'Internal Server Error'
  };

  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = { errorHandler };

