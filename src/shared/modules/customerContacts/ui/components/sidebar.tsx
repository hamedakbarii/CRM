import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useCustomerContactsCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getCustomerContactsList },
  } = useCustomerContactsCtx();

  return (
    <SidebarFilter
      disabled={isLoading}
      onSearch={() => getCustomerContactsList({})}
    >
      <TextFieldUI
        disabled={isLoading}
        label="نام مخاطب"
        value={name}
        onChange={setName}
      />
    </SidebarFilter>
  );
};
