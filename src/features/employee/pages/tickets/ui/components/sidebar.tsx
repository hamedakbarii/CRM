import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { useTicketsCtx } from "../context/hooks";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

const statusOptions = [
  { label: "همه", value: "" },
  { label: "باز", value: "open" },
  { label: "بسته", value: "closed" },
  { label: "در حال بررسی", value: "pending" },
];

export const Sidebar = () => {
  const {
    states: { isLoading, name, status, customerName, createDateRange },
    actions: { setName, setStatus, setCustomerName, setCreateDateRange },
    handlers: { getTicketsList, handlePersistParams },
  } = useTicketsCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => {
      handlePersistParams();
      getTicketsList({})
    }}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={name}
        onChange={setName}
      />

      <TextFieldUI
        disabled={isLoading}
        label="نام مشتری"
        value={customerName}
        onChange={setCustomerName}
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