const SECRET_NAMES =
  'authorization|password|secret|token|api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret';
const QUOTE = `\\\\?["']`; // also escaped: the request line carries its reason as JSON
const VALUE = `[^\\s"'\\\\,;&]`;

// Applied in order; bounded quantifiers keep long messages linear
const RULES: [RegExp, string][] = [
  [/(:\/\/)[^\s/:@]{0,256}:(?!\d{1,5}\/)[^\s"']{1,256}@/g, '$1[credentials]@'], // amqp://user:pass@host, not host:port/
  [/(?<![\w-])eyJ[\w-]{10,4096}\.[\w-]{1,4096}(\.[\w-]{0,4096})?/g, '[token]'], // JWT
  [/\b(Bearer|Basic)\s{1,3}[\w.~+/=-]{8,4096}/gi, '$1 [token]'],
  [/\b(sk|rk|pk|whsec|phc|phx|re|aact|github_pat|gh[a-z])_\w{12,}/g, '$1_[token]'], // Stripe, PostHog, Resend, Asaas, GitHub
  [
    new RegExp(
      `((?:${SECRET_NAMES})(?:=|${QUOTE}\\s{0,3}[:=]\\s{0,3})(?:${QUOTE})?)${VALUE}{4,}`,
      'gi',
    ),
    '$1[token]',
  ], // token=x, "secret": "x"
  [
    new RegExp(`((?:${SECRET_NAMES})\\s{0,3}[:=]\\s{0,3}(?:${QUOTE})?)${VALUE}{12,}`, 'gi'),
    '$1[token]',
  ], // x-api-key: x; longer, to keep "password: required"
  [
    /[\p{L}\p{N}_.+-]{1,64}(?:@|%40)(?:[\p{L}\p{N}.-]{1,253}\.\p{L}{2,}|[\p{L}\p{N}.-]{0,253}…)/giu,
    '[email]',
  ], // … = cut by requestLogger; core@12.7.0 in a stack path is not an email
  [/(?<!\d)\d{3}[. ]?\d{3}[. ]?\d{3}[- ]?\d{2}(?!\d)/g, '[cpf]'],
];

// Hides emails, CPFs and tokens of a text that leaves the app
export const redact = (text: string) =>
  RULES.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
