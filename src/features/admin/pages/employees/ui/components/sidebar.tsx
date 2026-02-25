import { Stack } from "@mui/material";

import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";

import { useEmployeesCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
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
    <Stack className="!space-y-3">
      <TextFieldUI
        disabled={isLoading}
        label="نام مشتری"
        value={name}
        onChange={setName}
      />
      <AutocompleteCustom
        disabled={isLoading}
        label="نقش"
        selectOption={positionOptions}
        value={position}
        onChange={setPosition}
      />

      <ButtonUI
        disabled={isLoading}
        onClick={() => getEmployeesList({})}
        className="!py-2 !sticky bottom-0 z-10"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </Stack>
  );
};
