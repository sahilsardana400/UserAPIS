import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),

  transports: [
    // log errors in separate file
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),

    // log all logs
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

// show logs in console (dev only)
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple()
    })
  );
}

export default logger;