import { base44 } from '@/api/base44Client';

class ErrorLogger {
  constructor() {
    this.errorQueue = [];
    this.maxQueueSize = 50;
    this.flushInterval = 30000; // 30 seconds
    this.startFlushInterval();
  }

  async log(error, context = {}) {
    const errorData = {
      message: error.message || String(error),
      stack: error.stack,
      type: error.name || 'Error',
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : null,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      context,
      severity: context.severity || 'error'
    };

    console.error('[ErrorLogger]', errorData);

    this.errorQueue.push(errorData);
    if (this.errorQueue.length >= this.maxQueueSize) {
      await this.flush();
    }
  }

  async flush() {
    if (this.errorQueue.length === 0) return;

    const errorsToSend = [...this.errorQueue];
    this.errorQueue = [];

    try {
      await base44.functions.invoke('logErrors', { errors: errorsToSend });
    } catch (err) {
      console.error('Failed to send errors:', err);
      this.errorQueue.push(...errorsToSend);
    }
  }

  startFlushInterval() {
    if (typeof window !== 'undefined') {
      setInterval(() => this.flush(), this.flushInterval);
    }
  }
}

export const errorLogger = new ErrorLogger();
export default errorLogger;