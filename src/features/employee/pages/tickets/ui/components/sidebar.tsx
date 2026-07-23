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
  { label: "باز", value: 0 },
  { label: "در حال بررسی", value: 1 },
  { label: "حل شده", value: 2 },
  { label: "بسته", value: 3 },
];

export const Sidebar = () => {
  const {
    states: { isLoading, name, ticketStatus, customer, createDateRange },
    actions: { setName, setTicketStatus, setCustomer, setCreateDateRange },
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
    getCustomersList({
      productId: null
    });
  }, []);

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
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="range"
        label="بازه تاریخ ایجاد"
        value={createDateRange}
        onChange={(v) => setCreateDateRange(v as DayRange)}
      />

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
        value={statusOptions.find((o) => o.value === ticketStatus) || null}
        onChange={(o) => setTicketStatus(o ? o.value : null)}
      />
    </SidebarFilter>
  );
};