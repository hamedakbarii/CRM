import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useTicketsCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getTicketsList },
  } = useTicketsCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getTicketsList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={name}
        onChange={setName}
      />
    </SidebarFilter>
  );
};
