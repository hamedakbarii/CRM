import { useContext } from "react";
import { ProductsAndServicesOpportunityCtx } from "..";

const useProductsAndServicesOpportunityCtx = () => {
  const ctx = useContext(ProductsAndServicesOpportunityCtx);
  if (!ctx)
    throw new Error(
      "useProductsAndServicesOpportunityCtx must be used within ProductsAndServicesOpportunityProvider",
    );

  return ctx;
};

export { useProductsAndServicesOpportunityCtx };
