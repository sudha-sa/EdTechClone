import { fetchMock, fetchMockPaginated } from './api';
import type { Content, Category } from '../types';
import {
  FEATURED_CONTENT,
  ALL_CONTENT,
  CATEGORIES,
  TRENDING_CONTENT,
  NEW_RELEASES,
  ACTION_MOVIES,
  DOCUMENTARY_SERIES,
  CONTINUE_WATCHING,
  PREMIUM_CONTENT,
} from '../constants/mockData';

export interface HomeScreenData {
  featured: Content[];
  trending: Content[];
  continueWatching: Content[];
  newReleases: Content[];
  actionMovies: Content[];
  documentariesAndSeries: Content[];
  premiumContent: Content[];
  categories: Category[];
}

/** Fetch all data needed for the home screen in one call */
export async function getHomeScreenData(): Promise<HomeScreenData> {
  return fetchMock(
    () => ({
      featured: FEATURED_CONTENT,
      trending: TRENDING_CONTENT,
      continueWatching: CONTINUE_WATCHING,
      newReleases: NEW_RELEASES,
      actionMovies: ACTION_MOVIES,
      documentariesAndSeries: DOCUMENTARY_SERIES,
      premiumContent: PREMIUM_CONTENT,
      categories: CATEGORIES,
    }),
    { delay: 1200 },
  );
}

/** Fetch a single content item by ID */
export async function getContentById(id: string): Promise<Content | null> {
  return fetchMock(
    () => ALL_CONTENT.find(c => c.id === id) ?? null,
    { delay: 800 },
  );
}

/** Fetch all categories */
export async function getCategories(): Promise<Category[]> {
  return fetchMock(() => CATEGORIES, { delay: 500 });
}

/** Search content by query string */
export async function searchContent(query: string): Promise<Content[]> {
  return fetchMock(
    () => {
      const q = query.toLowerCase().trim();
      if (!q) return [];
      return ALL_CONTENT.filter(
        c =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.genres.some(g => g.toLowerCase().includes(q)) ||
          c.tags.some(t => t.toLowerCase().includes(q)) ||
          c.category.toLowerCase().includes(q),
      );
    },
    { delay: 400 },
  );
}

/** Fetch paginated content list for infinite scroll */
export async function getContentPage(page: number, pageSize = 8) {
  return fetchMockPaginated(ALL_CONTENT, page, pageSize, { delay: 600 });
}

/** Fetch content by category */
export async function getContentByCategory(categoryName: string): Promise<Content[]> {
  return fetchMock(
    () => ALL_CONTENT.filter(c => c.category === categoryName || c.genres.includes(categoryName)),
    { delay: 700 },
  );
}

/** Fetch related content (same genre, different id) */
export async function getRelatedContent(contentId: string): Promise<Content[]> {
  return fetchMock(
    () => {
      const source = ALL_CONTENT.find(c => c.id === contentId);
      if (!source) return [];
      return ALL_CONTENT
        .filter(c => c.id !== contentId && c.genres.some(g => source.genres.includes(g)))
        .slice(0, 6);
    },
    { delay: 500 },
  );
}
