import { AsyncLocalStorage } from 'async_hooks';
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

export type RequestNoteLevel = 'log' | 'warn' | 'error';

export interface RequestNote {
  text: string;
  level: RequestNoteLevel; // raises the request line level, never lowers it
}

export interface RequestContext {
  origin: string; // ORIGIN column of every line logged during the request
  scope?: () => string | undefined; // from requestLogger({ scope })
  notes?: RequestNote[]; // appended to the request line instead of separate lines
}

export const requestContext = new AsyncLocalStorage<RequestContext>();

// Appends to the request line; false outside one
export function noteRequest(text: string, level: RequestNoteLevel = 'log') {
  const context = requestContext.getStore();

  if (!context) return false;

  (context.notes ??= []).push({ level, text });

  return true;
}

const CONTEXT = Symbol('merkaly.request.context');

type ContextRequest = Request & { [CONTEXT]?: RequestContext };

const hostOf = (origin?: string) => origin?.split('/').pop() || undefined;

// x-merkaly-host, Origin host or IP
export function requestOrigin(request: Request) {
  return (
    request.header('x-merkaly-host') ||
    hostOf(request.header('origin')) ||
    request.header('cf-connecting-ip') ||
    request.header('x-forwarded-for')?.split(',')[0].trim() ||
    request.socket?.remoteAddress?.replace(/^::ffff:/, '') ||
    'unknown'
  );
}

// One per request, first caller creates it
export function contextOf(request: Request): RequestContext {
  const req = request as ContextRequest;

  return (req[CONTEXT] ??= { origin: requestOrigin(request) });
}

// Re-enters after the body parsers
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(request: Request, _: Response, next: NextFunction) {
    requestContext.run(contextOf(request), next);
  }
}
