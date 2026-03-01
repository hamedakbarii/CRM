import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useCustomersCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getCustomersList },
  } = useCustomersCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getCustomersList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="نام مشتری"
        value={name}
        onChange={setName}
      />
    </SidebarFilter>
  );
};
