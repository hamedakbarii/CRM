import { configureStore } from "@reduxjs/toolkit";
import { userSlice } from "./user";

export const globalStore = configureStore({
  reducer: {
    user: userSlice.reducer,
  },
});

export type RootState = ReturnType<typeof globalStore.getState>;
export type AppDispatch = typeof globalStore.dispatch;
