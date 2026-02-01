import { useState, useEffect, useCallback, useRef } from "react";

export interface ScrollSpySection {
  id: string;
  sectionId: string;
}

interface UseScrollSpyOptions {
  sections: ScrollSpySection[];
  offset?: number;
  rootMargin?: string;
  threshold?: number | number[];
}

/**
 * Custom hook that implements scroll-spy functionality using IntersectionObserver
 * Tracks which section is currently in view and returns the active section ID
 */
export const useScrollSpy = ({
  sections,
  offset = 100,
  rootMargin = "-20% 0px -60% 0px",
  threshold = 0,
}: UseScrollSpyOptions) => {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sectionsMapRef = useRef<Map<string, string>>(new Map());

  // Build sections map for quick lookup
  useEffect(() => {
    sectionsMapRef.current.clear();
    sections.forEach((section) => {
      sectionsMapRef.current.set(section.sectionId, section.id);
    });
  }, [sections]);

  // Intersection Observer callback
  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      // Find the entry that is intersecting and has the highest intersection ratio
      const intersectingEntries = entries.filter((entry) => entry.isIntersecting);

      if (intersectingEntries.length > 0) {
        // Get the one closest to the top of the viewport
        const topMostEntry = intersectingEntries.reduce((prev, current) => {
          const prevRect = prev.boundingClientRect;
          const currentRect = current.boundingClientRect;
          return prevRect.top < currentRect.top ? prev : current;
        });

        const sectionId = topMostEntry.target.id;
        const mappedId = sectionsMapRef.current.get(sectionId);
        if (mappedId) {
          setActiveSection(mappedId);
        }
      }
    },
    []
  );

  // Setup observer
  useEffect(() => {
    // Cleanup previous observer
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    // Create new observer
    observerRef.current = new IntersectionObserver(handleIntersection, {
      rootMargin,
      threshold,
    });

    // Observe all sections
    sections.forEach((section) => {
      const element = document.getElementById(section.sectionId);
      if (element && observerRef.current) {
        observerRef.current.observe(element);
      }
    });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [sections, handleIntersection, rootMargin, threshold]);

  // Manual navigation handler that temporarily overrides scroll-spy
  const navigateToSection = useCallback(
    (targetId: string) => {
      const element = document.getElementById(targetId);
      if (element) {
        const headerOffset = offset;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });

        // Find the corresponding section ID
        const mappedId = sectionsMapRef.current.get(targetId);
        if (mappedId) {
          setActiveSection(mappedId);
        }
      }
    },
    [offset]
  );

  return {
    activeSection,
    setActiveSection,
    navigateToSection,
  };
};

export default useScrollSpy;
