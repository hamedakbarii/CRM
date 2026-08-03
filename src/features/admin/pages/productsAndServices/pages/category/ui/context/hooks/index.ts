import { useContext } from "react";
import { ProductsAndServiceCategoryContext } from "..";

const useProductsAndServicesCategoryCtx = () => {
  const ctx = useContext(ProductsAndServiceCategoryContext);
  if (!ctx)
    throw new Error(
      "useProductsAndServicesCategoryCtx must be used within productsAndServicesCategoryProvider",
    );

  return ctx;
};

export { useProductsAndServicesCategoryCtx };
