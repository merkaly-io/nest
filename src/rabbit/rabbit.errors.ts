export const describeError = (error: any): string =>
  error?.message ??
  error?.err?.message ??
  (typeof error === 'string' ? error : JSON.stringify(error));
