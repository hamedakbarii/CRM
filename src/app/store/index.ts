import { configureStore } from "@reduxjs/toolkit";
import { userSlice } from "./user";
import { dataSlice } from "./data";
import { staticDataApi } from "./api/staticData";

export const globalStore = configureStore({
  reducer: {
    user: userSlice.reducer,
    data: dataSlice.reducer,
    [staticDataApi.reducerPath]: staticDataApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "staticDataApi/executeQuery/fulfilled",
          "staticDataApi/subscriptions/unsubscribeQueryResult",
        ],
        ignoredPaths: [
          "staticDataApi.queries.getDateTime(undefined).data",
          "doctorData.serverDate",
        ],
      },
    }).concat(staticDataApi.middleware),
});

export type RootState = ReturnType<typeof globalStore.getState>;
export type AppDispatch = typeof globalStore.dispatch;
