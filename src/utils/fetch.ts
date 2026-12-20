type FetchInput = Parameters<typeof fetch>[0];
type FetchInit = Parameters<typeof fetch>[1];

export interface FetchRetryOptions {
  retries?: number;
  delayMs?: number;
  backoffFactor?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableNetworkError(error: unknown): boolean {
  if (!(error instanceof TypeError)) return false;

  const message = error.message.toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("networkerror") ||
    message.includes("network changed") ||
    message.includes("load failed")
  );
}

export async function fetchWithRetry(
  input: FetchInput,
  init?: FetchInit,
  options: FetchRetryOptions = {},
): Promise<Response> {
  const { retries = 2, delayMs = 300, backoffFactor = 2 } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(input, init);
    } catch (error) {
      lastError = error;

      const shouldRetry = attempt < retries && isRetryableNetworkError(error);
      if (!shouldRetry) {
        throw error;
      }

      console.warn(
        `[fetchWithRetry] Network error, retrying (${attempt + 1}/${retries})`,
        error,
      );
      await sleep(delayMs * backoffFactor ** attempt);
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Fetch failed");
}
