import { useCallback, useEffect, useRef, useState } from 'react';
import type { Content, LoadingState, PaginatedResponse } from '../types';
import type { HomeScreenData } from '../services/contentService';
import {
  getHomeScreenData,
  getContentById,
  getRelatedContent,
  searchContent,
  getContentPage,
} from '../services/contentService';

// ─── Home Screen Data Hook ────────────────────────────────────────────────────

interface UseHomeContentResult {
  data: HomeScreenData | null;
  state: LoadingState;
  error: string | null;
  refresh: () => void;
}

export function useHomeContent(): UseHomeContentResult {
  const [data, setData] = useState<HomeScreenData | null>(null);
  const [state, setState] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState('loading');
    setError(null);
    try {
      const result = await getHomeScreenData();
      setData(result);
      setState('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setState('error');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { data, state, error, refresh: load };
}

// ─── Content Detail Hook ──────────────────────────────────────────────────────

interface UseContentDetailResult {
  content: Content | null;
  related: Content[];
  state: LoadingState;
  error: string | null;
  refresh: () => void;
}

export function useContentDetail(contentId: string): UseContentDetailResult {
  const [content, setContent] = useState<Content | null>(null);
  const [related, setRelated] = useState<Content[]>([]);
  const [state, setState] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState('loading');
    setError(null);
    try {
      const [contentResult, relatedResult] = await Promise.all([
        getContentById(contentId),
        getRelatedContent(contentId),
      ]);
      setContent(contentResult);
      setRelated(relatedResult);
      setState('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setState('error');
    }
  }, [contentId]);

  useEffect(() => { load(); }, [load]);

  return { content, related, state, error, refresh: load };
}

// ─── Search Hook ──────────────────────────────────────────────────────────────

interface UseSearchResult {
  results: Content[];
  state: LoadingState;
  query: string;
  setQuery: (q: string) => void;
}

export function useSearch(): UseSearchResult {
  const [results, setResults] = useState<Content[]>([]);
  const [state, setState] = useState<LoadingState>('idle');
  const [query, setQuery] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults([]);
      setState('idle');
      return;
    }

    setState('loading');
    debounceRef.current = setTimeout(async () => {
      try {
        const found = await searchContent(query);
        setResults(found);
        setState('success');
      } catch {
        setState('error');
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  return { results, state, query, setQuery };
}

// ─── Infinite Scroll Hook ─────────────────────────────────────────────────────

interface UseInfiniteContentResult {
  items: Content[];
  state: LoadingState;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useInfiniteContent(pageSize = 8): UseInfiniteContentResult {
  const [items, setItems] = useState<Content[]>([]);
  const [state, setState] = useState<LoadingState>('idle');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const isLoadingRef = useRef(false);

  const loadPage = useCallback(async (pageNum: number, reset = false) => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;
    setState('loading');

    try {
      const res: PaginatedResponse<Content> = await getContentPage(pageNum, pageSize);
      setItems(prev => (reset ? res.data : [...prev, ...res.data]));
      setHasMore(res.hasMore);
      setPage(res.page);
      setState('success');
    } catch {
      setState('error');
    } finally {
      isLoadingRef.current = false;
    }
  }, [pageSize]);

  useEffect(() => { loadPage(1, true); }, [loadPage]);

  const loadMore = useCallback(() => {
    if (hasMore && state !== 'loading') {
      loadPage(page + 1);
    }
  }, [hasMore, state, loadPage, page]);

  const refresh = useCallback(() => {
    setPage(1);
    setHasMore(true);
    loadPage(1, true);
  }, [loadPage]);

  return { items, state, hasMore, loadMore, refresh };
}
