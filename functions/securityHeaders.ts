// Security Headers Middleware
export function addSecurityHeaders(response) {
  // Prevent MIME sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');

  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');

  // XSS Protection
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';");

  // Referrer Policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions Policy
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // HSTS
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  return response;
}

// Rate Limiting
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 100;

export function checkRateLimit(clientId) {
  const now = Date.now();
  const clientData = rateLimitStore.get(clientId) || { requests: [], blocked: false };

  // Clean old requests
  clientData.requests = clientData.requests.filter(time => now - time < RATE_LIMIT_WINDOW);

  if (clientData.requests.length >= MAX_REQUESTS_PER_WINDOW) {
    clientData.blocked = true;
    return { allowed: false, retryAfter: 60 };
  }

  clientData.requests.push(now);
  rateLimitStore.set(clientId, clientData);

  return { allowed: true };
}

// CSRF Protection
export function generateCSRFToken() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function validateCSRFToken(token, storedToken) {
  return token === storedToken;
}

// Input Validation
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// SQL Injection Prevention (use parameterized queries)
export function isSQLInjectionAttempt(input) {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)\b)/i,
    /('|"|;|--|\*|\/\*)/,
    /(\bOR\b.*=.*)/i,
    /(\bUNION\b)/i
  ];

  return sqlPatterns.some(pattern => pattern.test(input));
}

export default {
  addSecurityHeaders,
  checkRateLimit,
  generateCSRFToken,
  validateCSRFToken,
  sanitizeInput,
  isSQLInjectionAttempt
};