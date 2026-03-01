import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import { useContractsCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getContractsList },
  } = useContractsCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getContractsList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان قرارداد"
        value={name}
        onChange={setName}
      />
    </SidebarFilter>
  );
};
