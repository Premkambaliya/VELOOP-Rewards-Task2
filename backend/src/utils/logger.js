import pino from 'pino';

export const logger = pino({
  level: process.env.NODE_ENV === 'test' ? 'silent' : process.env.LOG_LEVEL || 'info',
  redact: {
    paths: [
      'req.headers.authorization',
      'password',
      'passwordHash',
      'fulfillmentDetails',
      'phone',
      'address',
      'email',
    ],
    censor: '[REDACTED]',
  },
});
