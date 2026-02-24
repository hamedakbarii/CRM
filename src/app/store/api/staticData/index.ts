import { createApi } from "@reduxjs/toolkit/query/react";

import { customBaseQuery } from "../baseQuery/customBaseQuery";
import { IResBase } from "@/app/config/intereptor/base";
import { IGetDateTimeResponse } from "@/shared/services/models/getDateTime";

export const staticDataApi = createApi({
  reducerPath: "staticDataApi",
  baseQuery: customBaseQuery("V1/StaticData/"),
  tagTypes: ["StaticData"],
  endpoints: (builder) => ({
    getDateTime: builder.query<Date, void>({
      query: () => ({
        url: "GetDateTime",
      }),
      keepUnusedDataFor: 60,
      transformResponse: (response: IResBase<IGetDateTimeResponse>) => {
        if (!response.data) return new Date();
        const dateTime = `${response.data.date},${response.data.time}`;

        const result = new Date(dateTime.replaceAll("-", "/"));
        return result;
      },
    }),
  }),
});

export const { useGetDateTimeQuery } = staticDataApi;
