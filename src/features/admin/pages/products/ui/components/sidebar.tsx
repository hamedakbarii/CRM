import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useProductsCtx } from "../context/hooks";

export const Sidebar = () => {
  const {
    states: { isLoading, name, code },
    actions: { setName, setCode },
    handlers: { getProductsList },
  } = useProductsCtx();

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getProductsList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان محصول"
        value={name}
        onChange={setName}
      />
      <TextFieldUI
        disabled={isLoading}
        label="کد محصول"
        value={code}
        onChange={setCode}
      />
    </SidebarFilter>
  );
};
