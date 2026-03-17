import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import localStorageUtils from "@/shared/lib/utils/localStorage";

import { initialDataStoreState } from "./initialState";

import { localStoragesName } from "@/shared/constants/enums";
import { ICustomerParams } from "@/shared/modules/customers/ui/context/interface";

export const dataSlice = createSlice({
  name: "data",
  initialState: initialDataStoreState,
  reducers: {
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;

      const prevParams = localStorageUtils.getItem(
        localStoragesName.customerParamsKey
      ) as ICustomerParams | undefined;
      localStorageUtils.setItem(localStoragesName.customerParamsKey, {
        ...prevParams,
        name: action.payload,
      });
    },
  },
});

export const { setSearchTerm } = dataSlice.actions;

export default dataSlice.reducer;
