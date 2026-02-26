import { Stack } from "@mui/material";

import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { useContractsCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getContractsList },
  } = useContractsCtx();

  return (
    <Stack className="!space-y-3">
      <TextFieldUI
        disabled={isLoading}
        label="عنوان قرارداد"
        value={name}
        onChange={setName}
      />

      <ButtonUI
        disabled={isLoading}
        onClick={() => getContractsList({})}
        className="!py-2 !sticky bottom-0 z-10"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </Stack>
  );
};
