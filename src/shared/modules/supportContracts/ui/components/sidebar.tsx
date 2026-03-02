import { Stack } from "@mui/material";

import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { useSupportContractsCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getSupportContractsList },
  } = useSupportContractsCtx();

  return (
    <Stack className="!space-y-3">
      <TextFieldUI
        disabled={isLoading}
        label="عنوان قرارداد پشتیبانی"
        value={name}
        onChange={setName}
      />

      <ButtonUI
        disabled={isLoading}
        onClick={() => getSupportContractsList({})}
        className="!py-2 !sticky bottom-0 z-10"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </Stack>
  );
};
