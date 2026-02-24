import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

import toast from "@/shared/ui/toast";

import { localStoragesName } from "@/shared/constants/enums";
import { IResBase } from "@/app/config/intereptor/base";

export const customBaseQuery = (baseUrl?: string) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: import.meta.env.VITE_REACT_APP_API_BASE_URL + (baseUrl ?? ""),
    prepareHeaders: (headers) => {
      const token = sessionStorage.getItem(localStoragesName.centerToken);
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }

      return headers;
    },
  });

  const baseQueryWithHandleError: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
  > = async (args, api, extraOptions) => {
    const result = await baseQuery(args, api, extraOptions);
    try {
      switch (result?.error?.status) {
        case 400: {
          const err = (
            (result.error.data as IResBase<any>).errors as string[]
          ).join(",");
          toast.error(err);
          break;
        }
        case 401: {
          break;
        }
        case 402: {
          const err = (
            (result.error.data as IResBase<any>).errors as string[]
          ).join(",");
          toast.warning(err);
          break;
        }
        case 403: {
          // toast.warning('متاسفانه دسترسی شما به این بخش محدود شده است')
          const err = (
            (result.error.data as IResBase<any>).errors as string[]
          ).join(",");
          toast.warning(err);
          break;
        }
        case 404: {
          toast.error("مسیر مورد نظر یافت نشد");
          break;
        }
        case 500: {
          toast.error("خطایی در سرور رخ داده است");
          break;
        }
        case 503: {
          toast.error("این سرویس موقتا در دسترس نمی باشد");
          break;
        }
      }
    } catch (error: any) {
      toast.error(error.message);
    }

    return result;
  };

  return baseQueryWithHandleError;
};
