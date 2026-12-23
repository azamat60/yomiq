import { useEffect, useState } from 'react';
import { openDatabase } from './repository';

const OPEN_TIMEOUT_MS = 10_000;

/**
 * Live queries swallow DatabaseClosedError, so a database that fails to open
 * looks exactly like one that is still loading. Opening it explicitly is the
 * only way to learn the reason. The timeout covers Safari, where the open
 * request can stay unanswered forever.
 */
export function useDbError(): string | null {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const report = (reason: string) => {
      if (active) setError(reason);
    };

    const timer = setTimeout(() => report(`Timeout: no response in ${OPEN_TIMEOUT_MS / 1000}s`), OPEN_TIMEOUT_MS);

    openDatabase()
      .catch((cause: unknown) => report(describe(cause)))
      .finally(() => clearTimeout(timer));

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return error;
}

function describe(cause: unknown): string {
  return cause instanceof Error ? `${cause.name}: ${cause.message}` : String(cause);
}
