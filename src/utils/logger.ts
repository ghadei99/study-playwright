/**
 * Minimal structured logger. In a larger framework you would swap this for
 * winston/pino, but the interface (info/warn/error with a context object)
 * is what matters — tests and clients log through here, never console.log.
 */
type Level = 'INFO' | 'WARN' | 'ERROR';

function log(level: Level, message: string, context?: Record<string, unknown>): void {
  const timestamp = new Date().toISOString();
  const suffix = context ? ` ${JSON.stringify(context)}` : '';
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] [${level}] ${message}${suffix}`);
}

export const logger = {
  info: (message: string, context?: Record<string, unknown>) => log('INFO', message, context),
  warn: (message: string, context?: Record<string, unknown>) => log('WARN', message, context),
  error: (message: string, context?: Record<string, unknown>) => log('ERROR', message, context),
};
