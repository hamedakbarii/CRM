import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { localStoragesName, User } from "@/constants/enums";
import { initialUserStoreState } from "./initialState";
import { ILoginResponse } from "@/features/auth/services/models/login";
import localStorageUtils from "@/lib/utils/localStorage";

export const userSlice = createSlice({
  name: "user",
  initialState: initialUserStoreState,
  reducers: {
    login: (state, action: PayloadAction<ILoginResponse["jwtToken"]>) => {
      state.token = action.payload;
      localStorageUtils.setItem(localStoragesName.token, action.payload);
    },
    // TODO: Chnage the PayloadAction Type
    setUserInfo: (
      state,
      action: PayloadAction<{
        id: number;
        firstName: string;
        lastName: string;
      }>
    ) => {
      state.userInfo = action.payload;
      localStorageUtils.setItem(localStoragesName.userInfo, action.payload);
    },
    setUserType: (state, action: PayloadAction<User>) => {
      state.userType = action.payload;
      localStorageUtils.setItem(
        localStoragesName.userType,
        JSON.stringify(action.payload)
      );
    },

    logout: (state) => {
      state.token = undefined;
      state.userInfo = undefined;
      state.userType = undefined;

      localStorageUtils.removeItem(localStoragesName.token);
      localStorageUtils.removeItem(localStoragesName.userInfo);
      localStorageUtils.removeItem(localStoragesName.userType);
    },
    setUserRoles: (state, action: PayloadAction<User[]>) => {
      state.userRoles = action.payload;
      localStorageUtils.setItem(localStoragesName.userRoles, action.payload);
    },
  },
});

export const { login, logout, setUserInfo, setUserType, setUserRoles } =
  userSlice.actions;

export default userSlice.reducer;
