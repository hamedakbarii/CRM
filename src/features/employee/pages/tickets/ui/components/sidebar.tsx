import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { useTicketsCtx } from "../context/hooks";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";
import { useCustomersCtx } from "@/shared/modules/customers/ui/context/hooks";
import { useEffect, useState } from "react";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

const statusOptions = [
  { label: "همه", value: "" },
  { label: "باز", value: "open" },
  { label: "بسته", value: "closed" },
  { label: "در حال بررسی", value: "pending" },
];

export const Sidebar = () => {
  const {
    states: { isLoading, name, status, customer, createDateRange },
    actions: { setName, setStatus, setCustomer, setCreateDateRange },
    handlers: { getTicketsList, handlePersistParams },
  } = useTicketsCtx();

  const {
    states: { customersList },
    handlers: { getCustomersList },
  } = useCustomersCtx();

  const [customerOptions, setCustomerOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);

  useEffect(() => {
    getCustomersList({});
  }, []);

  useEffect(() => {
    console.log('--customerList:', customersList);
  }, [customersList])

  useEffect(() => {
    if (customersList) {
      const options = customersList?.list.map((c) => ({
        label: c.centerName,
        value: c.customerId,
      }));
      setCustomerOptions(options);
    }
  }, [customersList]);

  return (
    <SidebarFilter
      disabled={isLoading}
      onSearch={() => {
        handlePersistParams();
        getTicketsList({});
      }}
    >
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={name}
        onChange={setName}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="مشتری"
        selectOption={customerOptions}
        value={customer}
        onChange={(o) => setCustomer(o)}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="وضعیت"
        selectOption={statusOptions}
        value={statusOptions.find((o) => o.value === status) || null}
        onChange={(o) => setStatus(o ? o.value : "")}
      />

      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="range"
        label="تاریخ ایجاد"
        value={createDateRange}
        onChange={(v) => setCreateDateRange(v as DayRange)}
      />
    </SidebarFilter>
  );
};