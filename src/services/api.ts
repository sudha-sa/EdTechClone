/**
 * Generic mock API layer — simulates real network requests
 * with configurable delay and random error simulation.
 */

const BASE_DELAY_MS = 600;
const ERROR_RATE = 0; // No random failures

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function fetchMock<T>(
  factory: () => T,
  options?: {
    delay?: number;
    errorMessage?: string;
  },
): Promise<T> {
  const delay = options?.delay ?? BASE_DELAY_MS + Math.random() * 400;
  await sleep(delay);

  // Simulate occasional network errors
  if (Math.random() < ERROR_RATE) {
    throw new Error(options?.errorMessage ?? 'Network request failed. Please try again.');
  }

  return factory();
}

export async function fetchMockPaginated<T>(
  allItems: T[],
  page: number,
  pageSize = 10,
  options?: { delay?: number },
): Promise<{ data: T[]; page: number; totalPages: number; hasMore: boolean }> {
  const delay = options?.delay ?? BASE_DELAY_MS;
  await sleep(delay);

  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const data = allItems.slice(start, end);
  const totalPages = Math.ceil(allItems.length / pageSize);

  return {
    data,
    page,
    totalPages,
    hasMore: page < totalPages,
  };
}
