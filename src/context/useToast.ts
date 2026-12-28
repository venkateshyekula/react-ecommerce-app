import { useCustomToast } from "./useCustomToast";

export const useToast = () => {
  const { toasts, showToast, dismissToast } = useCustomToast();
  return { toasts, showToast, removeToast: dismissToast, dismissToast };
};