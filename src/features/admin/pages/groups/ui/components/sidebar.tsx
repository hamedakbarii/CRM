import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import { useGroupsCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getGroupsList },
  } = useGroupsCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getGroupsList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان گروه"
        value={name}
        onChange={setName}
      />
    </SidebarFilter>
  );
};
