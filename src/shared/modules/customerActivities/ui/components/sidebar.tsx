import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { useCustomerActivitiesCtx } from "../context/hooks";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";
import {
  ActivityStatus,
  ActivityStatusLabel,
} from "@/shared/constants/enums/activityStatus";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

const activityTypeOptions = Object.entries(ActivityType)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ActivityTypeLabel[v as ActivityType],
    value: v as ActivityType,
  }));

const activityStatusOptions = Object.entries(ActivityStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ActivityStatusLabel[v as ActivityStatus],
    value: v as ActivityStatus,
  }));

export const Sidebar = () => {
  const {
    states: { isLoading, activityType, activityStatus, activityCompletionTime },
    actions: { setActivityType, setActivityStatus, setActivityCompletionTime },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();

  return (
    <SidebarFilter
      disabled={isLoading}
      onSearch={() => getCustomerActivitiesList({})}
    >
      {/* <AutocompleteUI
        disabled={isLoading}
        label="نام مشتری"
        selectOption={customerOptions}
        value={customer}
        onChange={setCustomer}
        onLoadMore={loadCustomerOptions}
      /> */}
      <AutocompleteUI
        disabled={isLoading}
        label="نوع فعالیت"
        selectOption={activityTypeOptions}
        value={
          activityTypeOptions.find((o) => o.value === activityType) || null
        }
        onChange={(o) => setActivityType(o ? o.value : null)}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="وضعیت فعالیت"
        selectOption={activityStatusOptions}
        value={
          activityStatusOptions.find((o) => o.value === activityStatus) || null
        }
        onChange={(o) => setActivityStatus(o ? o.value : null)}
      />
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        label="تاریخ انجام"
        mode="single"
        value={activityCompletionTime}
        onChange={(v) => setActivityCompletionTime(v as DayValue)}
      />
    </SidebarFilter>
  );
};
