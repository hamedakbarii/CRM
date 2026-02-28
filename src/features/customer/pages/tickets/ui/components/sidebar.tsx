import { Stack } from "@mui/material";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useTicketsCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getTicketsList },
  } = useTicketsCtx();

  return (
    <Stack className="!space-y-3">
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={name}
        onChange={setName}
      />

      <ButtonUI
        disabled={isLoading}
        onClick={() => getTicketsList({})}
        className="!py-2 !sticky bottom-0 z-10"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </Stack>
  );
};
