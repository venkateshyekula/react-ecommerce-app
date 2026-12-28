import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import type {
  CustomToastItem,
  ToastContextValue,
  ToastVariant
} from "../types/toast";
import { ToastContext } from "./ToastContextObject";

interface ToastProviderProps {
  children: ReactNode;
}

const TOAST_DURATION = 3800;

export const ToastProvider = ({ children }: ToastProviderProps) => {
  const [toasts, setToasts] = useState<CustomToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const removeToast = useCallback((toastId: string): void => {
    const timer = timersRef.current.get(toastId);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(toastId);
    }

    setToasts((previousToasts) =>
      previousToasts.filter((toast) => toast.id !== toastId)
    );
  }, []);

  const showToast = useCallback(
    (
      title: string,
      message: string = "",
      variant: ToastVariant = "info",
      duration: number = TOAST_DURATION
    ): void => {
      const toastId = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const toast: CustomToastItem = {
        id: toastId,
        title,
        message,
        variant,
        duration
      };

      setToasts((previousToasts) => [toast, ...previousToasts]);

      const timer = window.setTimeout(() => {
        removeToast(toastId);
      }, duration);
      timersRef.current.set(toastId, timer);
    },
    [removeToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      toasts,
      showToast,
      removeToast,
      dismissToast: removeToast
    }),
    [toasts, showToast, removeToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
};