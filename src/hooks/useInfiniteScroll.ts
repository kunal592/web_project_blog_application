import { useState, useEffect, useCallback } from 'react';

interface UseInfiniteScrollOptions {
  threshold?: number;
  rootMargin?: string;
}

export const useInfiniteScroll = (
  callback: () => void,
  hasMore: boolean,
  loading: boolean,
  options: UseInfiniteScrollOptions = {}
) => {
  const [isFetching, setIsFetching] = useState(false);
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);

  const { threshold = 1.0, rootMargin = '100px' } = options;

  useEffect(() => {
    if (!targetElement || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setIsFetching(true);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(targetElement);

    return () => {
      if (targetElement) {
        observer.unobserve(targetElement);
      }
    };
  }, [targetElement, hasMore, loading, threshold, rootMargin]);

  useEffect(() => {
    if (!isFetching) return;

    callback();
    setIsFetching(false);
  }, [isFetching, callback]);

  const lastElementRef = useCallback((node: HTMLElement | null) => {
    setTargetElement(node);
  }, []);

  return { lastElementRef, isFetching };
};