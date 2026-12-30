const SECRET_NAMES =
  'authorization|password|secret|token|api_?key|access_?token|refresh_?token|client_?secret';

// Applied in order; bounded quantifiers keep long messages linear
const RULES: [RegExp, string][] = [
  [/(:\/\/)[^\s/:@]{0,256}:[^\s/@]{1,256}@/g, '$1[credentials]@'], // amqp://user:pass@host
  [/\beyJ[\w-]{10,}\.[\w-]+(\.[\w-]*)?/g, '[token]'], // JWT
  [/\b(Bearer|Basic)\s+[\w.~+/=-]{8,}/gi, '$1 [token]'],
  [/\b(sk|rk|pk|whsec|phc|phx|re|ghp|ghs)_\w{12,}/g, '$1_[token]'], // provider keys: Stripe, PostHog, Resend, GitHub
  [
    new RegExp(`((?:${SECRET_NAMES})["']?\\s{0,3}[:=]\\s{0,3}["']?)[^\\s"',;&]{12,}`, 'gi'),
    '$1[token]',
  ], // token=..., "secret": "..."
  [/[\w.+-]{1,64}@[a-z0-9.-]{1,253}\.[a-z]{2,}/gi, '[email]'], // core@12.7.0 in a stack path is not an email
  [/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{11}\b/g, '[cpf]'],
];

// Hides emails, CPFs and tokens of a text that leaves the app
export const redact = (text: string) =>
  RULES.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
