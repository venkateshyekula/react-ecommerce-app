import { useCustomToast } from "../../context/useCustomToast";
import { CustomToastContainer as ToastView } from "./CustomToast";

const ToastContainer = () => {
  const { toasts, dismissToast } = useCustomToast();

  return (
    <ToastView toasts={toasts} onDismiss={dismissToast} />
  );
};

export default ToastContainer;