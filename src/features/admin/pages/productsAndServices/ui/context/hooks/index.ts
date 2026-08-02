import { useContext } from "react";
import { ProductsAndServicesContext } from "..";

const useProductsAndServicesCtx = () => {
  const ctx = useContext(ProductsAndServicesContext);
  if (!ctx)
    throw new Error(
      "useProductsAndServicesCtx must be used within ProductsAndServicesProvider",
    );

  return ctx;
};

export { useProductsAndServicesCtx };
