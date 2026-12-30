import { PostHog } from 'posthog-node';
import { env } from '../config';
import { redact } from './redact';
import type { LogLevel } from '@nestjs/common';

const HOST = 'https://us.i.posthog.com';
const SHUTDOWN_TIMEOUT = 5000; // an unreachable PostHog never holds the shutdown longer

const SEVERITY = {
  verbose: 'trace',
  debug: 'debug',
  log: 'info',
  warn: 'warn',
  error: 'error',
  fatal: 'fatal',
} as const satisfies Record<LogLevel, string>;

const HOSTNAME = /^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?$/i; // a visitor IP never matches

export interface PostHogLogLine {
  tier: LogLevel;
  kind: string;
  message: string;
  origin?: string; // sent only when it is a host
  scope?: string; // sent only when it is an organization id
  stack?: unknown;
}

// Copy of the console lines in PostHog Logs: batched in the background, never throws
export class PostHogLogs {
  private readonly client?: PostHog;

  constructor(service?: string) {
    const key = env.string('POSTHOG_LOGS_KEY');

    if (!env.isProduction || !key || !service) return;

    this.client = new PostHog(key, { host: HOST, logs: { serviceName: service } });
  }

  public send({ tier, kind, message, origin, scope, stack }: PostHogLogLine) {
    this.client?.captureLog({
      body: redact(String(message || kind)), // PostHog drops a record without body
      level: SEVERITY[tier],
      attributes: {
        kind,
        ...(origin && HOSTNAME.test(origin) && { origin }),
        ...(scope?.startsWith('org_') && { organization_id: scope }),
        ...(typeof stack === 'string' && { 'exception.stacktrace': redact(stack) }),
      },
    });
  }

  public shutdown() {
    return this.client?.shutdown(SHUTDOWN_TIMEOUT);
  }
}
