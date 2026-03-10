import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";

import { useEmployeesCtx } from "../context/hooks";

import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

export const Sidebar = () => {
  const {
    states: { isLoading, name, position },
    actions: { setName, setPosition },
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getEmployeesList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="نام مشتری"
        value={name}
        onChange={setName}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="نقش"
        selectOption={positionOptions}
        value={positionOptions.find((o) => o.value === position) || null}
        onChange={(o) => setPosition(o ? o.value : null)}
      />
    </SidebarFilter>
  );
};
