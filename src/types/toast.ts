import type {
  CustomToastItem,
  CustomToastVariant,
} from "../components/common/CustomToast";

export type { CustomToastItem, CustomToastVariant };
export type ToastVariant = CustomToastVariant;
export type ToastMessage = CustomToastItem;

export interface ToastContextValue {
  toasts: ToastMessage[];
  showToast: (
    title: string,
    message?: string,
    variant?: ToastVariant,
    duration?: number
  ) => void;
  removeToast: (toastId: string) => void;
  dismissToast: (toastId: string) => void;
}