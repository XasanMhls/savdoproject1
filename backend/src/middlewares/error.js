export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Record not found';
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
  }

  if (err.name === 'MongoServerSelectionError') {
    statusCode = 503;
    message = 'Database is unavailable. Please check MongoDB connection.';
  }

  res.status(statusCode).json({
    message
  });
}
