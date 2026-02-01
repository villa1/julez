import { useState, useEffect, useCallback, useRef } from "react";

type ScrollDirection = "up" | "down" | null;

interface UseScrollDirectionOptions {
  threshold?: number;
  initialDirection?: ScrollDirection;
}

export function useScrollDirection({
  threshold = 10,
  initialDirection = null,
}: UseScrollDirectionOptions = {}) {
  const [scrollDirection, setScrollDirection] = useState<ScrollDirection>(initialDirection);
  const [isAtTop, setIsAtTop] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  const updateScrollDirection = useCallback(() => {
    const scrollY = window.scrollY;
    
    // Check if at top
    setIsAtTop(scrollY < 50);
    
    // Determine scroll direction with threshold
    const diff = scrollY - lastScrollY.current;
    
    if (Math.abs(diff) > threshold) {
      setScrollDirection(diff > 0 ? "down" : "up");
      lastScrollY.current = scrollY;
    }
    
    ticking.current = false;
  }, [threshold]);

  const onScroll = useCallback(() => {
    if (!ticking.current) {
      window.requestAnimationFrame(updateScrollDirection);
      ticking.current = true;
    }
  }, [updateScrollDirection]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    setIsAtTop(window.scrollY < 50);
    
    window.addEventListener("scroll", onScroll, { passive: true });
    
    return () => window.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  return { scrollDirection, isAtTop };
}
