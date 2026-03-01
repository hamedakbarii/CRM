import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useTaskBoardsCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name },
    actions: { setName },
    handlers: { getTaskBoardsList },
  } = useTaskBoardsCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getTaskBoardsList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان بورد"
        value={name}
        onChange={setName}
      />
    </SidebarFilter>
  );
};
