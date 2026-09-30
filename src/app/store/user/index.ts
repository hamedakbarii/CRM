import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import localStorageUtils from "@/shared/lib/utils/localStorage";

import { localStoragesName, User } from "@/shared/constants/enums";
import { initialUserStoreState } from "./initialState";
import { ILoginResponse } from "@/features/auth/services/models/login";
import { IGetUserDetailResponse } from "@/shared/services/models/accountServices";

export const userSlice = createSlice({
  name: "user",
  initialState: initialUserStoreState,
  reducers: {
    login: (state, action: PayloadAction<ILoginResponse["jwtToken"]>) => {
      state.token = action.payload;
      localStorageUtils.setItem(localStoragesName.token, action.payload);
    },
    setUserInfo: (
      state,
      action: PayloadAction<IGetUserDetailResponse | undefined>,
    ) => {
      state.userInfo = action.payload;
      if (!action.payload)
        return localStorageUtils.removeItem(localStoragesName.userInfo);

      return localStorageUtils.setItem(
        localStoragesName.userInfo,
        action.payload,
      );
    },
    setUserType: (state, action: PayloadAction<User | undefined>) => {
      state.userType = action.payload;

      if (!action.payload)
        return localStorageUtils.removeItem(localStoragesName.userType);

      return localStorageUtils.setItem(
        localStoragesName.userType,
        action.payload,
      );
    },

    logout: (state) => {
      state.token = undefined;
      state.userInfo = undefined;
      state.userType = undefined;
      state.userRoles = undefined;
      state.tenants = undefined;

      localStorageUtils.removeItem(localStoragesName.token);
      localStorageUtils.removeItem(localStoragesName.userInfo);
      localStorageUtils.removeItem(localStoragesName.userType);
      localStorageUtils.removeItem(localStoragesName.userRoles);
      localStorageUtils.removeItem(localStoragesName.tenants);
      localStorageUtils.removeItem(localStoragesName.navigationTabsKey);
      localStorageUtils.removeItem(localStoragesName.taskFieldsKey);
      // localStorageUtils.removeItem(localStoragesName.taskParamsKey);
      localStorageUtils.removeItem(localStoragesName.customerParamsKey);
      localStorageUtils.removeItem("create-task-draft");
    },
    setUserRoles: (state, action: PayloadAction<User[]>) => {
      state.userRoles = action.payload;
      localStorageUtils.setItem(localStoragesName.userRoles, action.payload);
    },
    setUserTenants: (
      state,
      action: PayloadAction<ILoginResponse["tenants"]>,
    ) => {
      state.tenants = action.payload;
      localStorageUtils.setItem(localStoragesName.tenants, action.payload);
    },
  },
});

export const {
  login,
  logout,
  setUserInfo,
  setUserType,
  setUserRoles,
  setUserTenants,
} = userSlice.actions;

export default userSlice.reducer;
