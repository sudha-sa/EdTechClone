import { fetchMock } from './api';
import type { UserProfile, WatchHistoryItem } from '../types';
import { MOCK_PROFILE, MOCK_WATCH_HISTORY } from '../constants/mockData';

/** Fetch user profile */
export async function getUserProfile(): Promise<UserProfile> {
  return fetchMock(() => ({ ...MOCK_PROFILE }), { delay: 700 });
}

/** Fetch watch history */
export async function getWatchHistory(): Promise<WatchHistoryItem[]> {
  return fetchMock(() => [...MOCK_WATCH_HISTORY], { delay: 600 });
}

/** Update user plan (mock) */
export async function updateUserPlan(plan: UserProfile['plan']): Promise<UserProfile> {
  return fetchMock(
    () => ({ ...MOCK_PROFILE, plan }),
    { delay: 1000 },
  );
}

/** Add to watchlist (mock) */
export async function toggleWatchlist(contentId: string, isAdding: boolean): Promise<{ success: boolean }> {
  return fetchMock(
    () => ({ success: true }),
    { delay: 300 },
  );
}
