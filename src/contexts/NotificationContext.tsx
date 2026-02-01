import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface NotificationCounts {
  cart: number;
  notifications: number;
  messages: number;
}

interface NotificationContextType {
  counts: NotificationCounts;
  setCartCount: (count: number) => void;
  setNotificationCount: (count: number) => void;
  setMessageCount: (count: number) => void;
  incrementCart: () => void;
  decrementCart: () => void;
  clearCart: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [counts, setCounts] = useState<NotificationCounts>({
    cart: 0,
    notifications: 0,
    messages: 0,
  });

  const setCartCount = useCallback((count: number) => {
    setCounts((prev) => ({ ...prev, cart: Math.max(0, count) }));
  }, []);

  const setNotificationCount = useCallback((count: number) => {
    setCounts((prev) => ({ ...prev, notifications: Math.max(0, count) }));
  }, []);

  const setMessageCount = useCallback((count: number) => {
    setCounts((prev) => ({ ...prev, messages: Math.max(0, count) }));
  }, []);

  const incrementCart = useCallback(() => {
    setCounts((prev) => ({ ...prev, cart: prev.cart + 1 }));
  }, []);

  const decrementCart = useCallback(() => {
    setCounts((prev) => ({ ...prev, cart: Math.max(0, prev.cart - 1) }));
  }, []);

  const clearCart = useCallback(() => {
    setCounts((prev) => ({ ...prev, cart: 0 }));
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        counts,
        setCartCount,
        setNotificationCount,
        setMessageCount,
        incrementCart,
        decrementCart,
        clearCart,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
