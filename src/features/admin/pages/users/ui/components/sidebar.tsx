import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useUsersCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name, email },
    actions: { setName, setEmail },
    handlers: { getUsersList },
  } = useUsersCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getUsersList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="نام"
        value={name}
        onChange={setName}
      />
      <TextFieldUI
        disabled={isLoading}
        type="email"
        label="ایمیل"
        value={email}
        placeholder="example@gmail.com"
        onChange={setEmail}
      />
    </SidebarFilter>
  );
};
