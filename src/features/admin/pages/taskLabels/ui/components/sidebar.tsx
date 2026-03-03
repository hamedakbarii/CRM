import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useTaskLabelsCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getTaskLabelsList },
  } = useTaskLabelsCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getTaskLabelsList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={name}
        onChange={setName}
      />
    </SidebarFilter>
  );
};
