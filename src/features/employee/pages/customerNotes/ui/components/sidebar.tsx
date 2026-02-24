import { useState } from "react";
import { Stack } from "@mui/material";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";
import { getCustomers } from "@/features/admin/pages/customers/services";

import { useCustomerNotesCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { ISelectListParams } from "@/shared/constants/types";

export const Sidebar = () => {
  const {
    states: { isLoading, customer },
    actions: { setCustomer },
    handlers: { getCustomerNotesList },
  } = useCustomerNotesCtx();

  const [customerOptions, setCustomOptions] = useState<
    ICustomAutoCompleteOptions<string, number, never, string | null>[]
  >([]);

  const loadCustomerOptions = async (
    params: ISelectListParams,
    signal?: AbortSignal
  ) => {
    // TODO: Use the selectList
    const { data } = await getCustomers(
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
      value: d.customerId,
      picture: d.picture?.startsWith("/") ? d.picture : null,
    }));

    setCustomOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  return (
    <Stack className="!space-y-3">
      <AutocompleteCustom
        disabled={isLoading}
        label="نام مشتری"
        selectOption={customerOptions}
        value={customer}
        onChange={setCustomer}
        onLoadMore={loadCustomerOptions}
      />

      <ButtonUI
        disabled={isLoading}
        onClick={() => getCustomerNotesList({})}
        className="!py-2 !sticky bottom-0 z-10"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </Stack>
  );
};
