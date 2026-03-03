import { useState } from "react";

import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";
import { getCustomersSelectList } from "@/shared/services";

import { useCustomerActivitiesCtx } from "../context/hooks";

import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";

export const Sidebar = () => {
  const {
    states: { isLoading, customer },
    actions: { setCustomer },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();

  const [customerOptions, setCustomOptions] = useState<
    ICustomAutoCompleteOptions<string, number, never, string | null>[]
  >([]);

  const loadCustomerOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getCustomersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
      picture: d.picture?.startsWith("/") ? d.picture : null,
    }));

    setCustomOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  return (
    <SidebarFilter
      disabled={isLoading}
      onSearch={() => getCustomerActivitiesList({})}
    >
      <AutocompleteCustom
        disabled={isLoading}
        label="نام مشتری"
        selectOption={customerOptions}
        value={customer}
        onChange={setCustomer}
        onLoadMore={loadCustomerOptions}
      />
    </SidebarFilter>
  );
};
