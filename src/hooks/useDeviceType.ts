import { useState, useEffect, useCallback } from 'react';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

interface DeviceBreakpoints {
  /** Max width for mobile phones */
  mobileMax: number;
  /** Max width for tablets */
  tabletMax: number;
}

const DEFAULT_BREAKPOINTS: DeviceBreakpoints = {
  mobileMax: 480,  // < 480px = mobile phone
  tabletMax: 1024, // 480-1024px = tablet, > 1024px = desktop
};

interface UseDeviceTypeReturn {
  /** Current device type */
  deviceType: DeviceType;
  /** Is mobile phone (< 480px) */
  isMobile: boolean;
  /** Is tablet (480-1024px) */
  isTablet: boolean;
  /** Is desktop (> 1024px) */
  isDesktop: boolean;
  /** Is touch device */
  isTouchDevice: boolean;
  /** Current viewport width */
  viewportWidth: number;
}

/**
 * Unified hook for device type detection
 * Single source of truth for responsive behavior
 * 
 * Breakpoints:
 * - Mobile: < 480px
 * - Tablet: 480px - 1024px  
 * - Desktop: > 1024px
 */
export function useDeviceType(
  breakpoints: DeviceBreakpoints = DEFAULT_BREAKPOINTS
): UseDeviceTypeReturn {
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  const getDeviceType = useCallback((width: number): DeviceType => {
    if (width < breakpoints.mobileMax) return 'mobile';
    if (width <= breakpoints.tabletMax) return 'tablet';
    return 'desktop';
  }, [breakpoints.mobileMax, breakpoints.tabletMax]);

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };

    // Set initial value
    handleResize();

    // Debounced resize handler for performance
    let timeoutId: ReturnType<typeof setTimeout>;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, 100);
    };

    window.addEventListener('resize', debouncedResize);
    
    // Also listen to orientation change for mobile devices
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
      window.removeEventListener('orientationchange', handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  const deviceType = getDeviceType(viewportWidth);
  const isTouchDevice = typeof window !== 'undefined' && 
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  return {
    deviceType,
    isMobile: deviceType === 'mobile',
    isTablet: deviceType === 'tablet',
    isDesktop: deviceType === 'desktop',
    isTouchDevice,
    viewportWidth,
  };
}

export default useDeviceType;
