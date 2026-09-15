import { useContext } from "react";
import { InventoriesContext } from "..";

const useInventoriesCtx = () => {
  const ctx = useContext(InventoriesContext);
  if (!ctx)
    throw new Error(
      "useInventoriesCtx must be used within InventoriesProvider",
    );

  return ctx;
};

export { useInventoriesCtx };
