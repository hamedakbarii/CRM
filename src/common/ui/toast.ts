import { toast as hotToast, ToastOptions } from "react-hot-toast";

type ToastWithWarning = typeof hotToast & {
  warning: (message: string, options?: ToastOptions) => string;
};

const toast = hotToast as ToastWithWarning;

toast.warning = (message, options) =>
  hotToast(message, {
    icon: "⚠️",
    style: {
      background: "#FFF3CD",
      color: "#856404",
      border: "1px solid #FFEEBA",
    },
    ...options,
  });

export default toast;
