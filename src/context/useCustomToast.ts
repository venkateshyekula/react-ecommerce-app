import { useContext } from "react";
import { ToastContext } from "./ToastContextObject";

export const useCustomToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useCustomToast must be used within a ToastProvider.");
  }

  return {
    toasts: context.toasts,
    showToast: context.showToast,
    dismissToast: context.dismissToast,
  };
};
