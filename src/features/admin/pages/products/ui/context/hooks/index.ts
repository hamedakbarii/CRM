import { useContext } from "react";
import { ProductsContext } from "../";

const useProductsCtx = () => {
  const ctx = useContext(ProductsContext);
  if (!ctx)
    throw new Error("useProductsCtx must be used within ProductsProvider");

  return ctx;
};

export { useProductsCtx };
