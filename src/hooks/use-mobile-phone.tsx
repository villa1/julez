import * as React from "react";

// Breakpoint for mobile phones only (excludes tablets)
// Mobile phones: < 480px width
// Tablets: 480px - 1024px
// Desktop: > 1024px
const MOBILE_PHONE_MAX_WIDTH = 480;

export function useIsMobilePhone() {
  const [isMobilePhone, setIsMobilePhone] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const checkIsMobilePhone = () => {
      const width = window.innerWidth;
      // Only true for mobile phones (under 480px)
      const isMobile = width < MOBILE_PHONE_MAX_WIDTH;
      
      // Additional check using touch capability and screen size
      // Tablets typically have larger screens even in portrait mode
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmallScreen = window.screen.width < 600;
      
      // Consider it a mobile phone if:
      // 1. Viewport is less than 480px AND
      // 2. Either has touch capability with small physical screen OR viewport is very narrow
      setIsMobilePhone(isMobile && (isSmallScreen || width < 400));
    };

    const mql = window.matchMedia(`(max-width: ${MOBILE_PHONE_MAX_WIDTH - 1}px)`);
    
    const onChange = () => {
      checkIsMobilePhone();
    };

    mql.addEventListener("change", onChange);
    checkIsMobilePhone();
    
    // Also listen to resize for more accurate detection
    window.addEventListener("resize", onChange);
    
    return () => {
      mql.removeEventListener("change", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, []);

  return !!isMobilePhone;
}

// Alternative simpler hook based purely on viewport width
export function useIsSmallMobile() {
  const [isSmallMobile, setIsSmallMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_PHONE_MAX_WIDTH - 1}px)`);
    
    const onChange = () => {
      setIsSmallMobile(window.innerWidth < MOBILE_PHONE_MAX_WIDTH);
    };

    mql.addEventListener("change", onChange);
    setIsSmallMobile(window.innerWidth < MOBILE_PHONE_MAX_WIDTH);
    
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isSmallMobile;
}
