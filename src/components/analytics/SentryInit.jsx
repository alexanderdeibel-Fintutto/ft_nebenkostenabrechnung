import { base44 } from '@/api/base44Client';

export function initSentry() {
  const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
  
  if (!sentryDsn) {
    console.warn('Sentry DSN not configured');
    return;
  }

  // Load Sentry script dynamically
  const script = document.createElement('script');
  script.src = 'https://browser.sentry-cdn.com/7.91.0/bundle.min.js';
  script.async = true;
  script.onload = () => {
    if (window.Sentry) {
      window.Sentry.init({
        dsn: sentryDsn,
        environment: import.meta.env.MODE,
        tracesSampleRate: 1.0,
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
        beforeSend(event) {
          if (event.exception) {
            const error = event.exception.values?.[0]?.value || '';
            if (error.includes('ResizeObserver loop')) return null;
          }
          return event;
        }
      });

      // Attach user context
      base44.auth.me()
        .then(user => {
          if (user && window.Sentry) {
            window.Sentry.setUser({
              id: user.id,
              email: user.email,
              username: user.full_name
            });
          }
        })
        .catch(() => {});
    }
  };
  document.head.appendChild(script);
}

export function captureException(error) {
  if (window.Sentry) {
    window.Sentry.captureException(error);
  }
}