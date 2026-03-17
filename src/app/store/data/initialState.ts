import localStorageUtils from "@/shared/lib/utils/localStorage";

import { localStoragesName } from "@/shared/constants/enums";
import { IInitialStateStoreData } from "./interfaces/InitialState";
import { ICustomerParams } from "@/shared/modules/customers/ui/context/interface";

const storedParams = localStorageUtils.getItem(
  localStoragesName.customerParamsKey
) as ICustomerParams | undefined;

export const initialDataStoreState: IInitialStateStoreData = {
  searchTerm: storedParams?.name ?? "",
};
