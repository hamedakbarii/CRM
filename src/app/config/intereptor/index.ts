import axios from "axios";
import toast from "@/shared/ui/toast";
import { defaultHeaders } from "./base";

const http = axios.create({
  baseURL: import.meta.env.VITE_REACT_APP_API_BASE_URL,
});

http.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // درخواست‌های «silent» (مثلاً بررسی وضعیت VoIP) نباید هیچ toast نمایش دهند؛
    // فقط وضعیت متصل/قطع اهمیت دارد.
    if ((error?.config as any)?.silent === true) {
      return Promise.reject(error);
    }

    try {
      const { status, data, request } = error.response || {};

      const err = (data?.errors ?? ([] as string[])).join(",");
      const warnings = (data?.warnings ?? ([] as string[])).join(",");

      if (warnings?.length) {
        toast.warning(warnings);
        return Promise.reject(error);
      }

      if (err?.length) {
        toast.error(err);
        return Promise.reject(error);
      }

      if (status === 500) {
        toast.error("خطایی در سرور رخ داده است");
        return Promise.reject(error);
      }

      if (status === 503) {
        toast.error("این سرویس موقتا در دسترس نمی باشد");
        return Promise.reject(error);
      }

      if (status === 403 && request?.responseURL) {
        // const urls: string[] = request.responseURL.toString().split("/");
        // const index = urls.findIndex((x) => x === "api");

        // toast.warning(
        //   `403 : دسترسی به " ${urls[index + 1]?.split("?")} " محدود شده است`
        // );
        toast.warning("متاسفانه دسترسی شما به این بخش محدود شده است");

        return Promise.reject(error);
      }

      if (error.code !== "ERR_CANCELED")
        return toast.error(`خطای برقراری ارتباط با سرور`);
    } catch (er) {
      console.log("Axios Error :", er);
    }

    return Promise.reject(error);
  },
);

http.interceptors.request.use(
  (config) => {
    const authHeader = defaultHeaders();

    if (authHeader && !config.headers.has("Authorization")) {
      config.headers.set("Authorization", authHeader.Authorization);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default http;
