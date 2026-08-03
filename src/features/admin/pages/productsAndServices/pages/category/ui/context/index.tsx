import { createContext, ReactNode, useState } from "react";
import { ICtxValue } from "./interface";

const ProductsAndServiceCategoryContext = createContext<ICtxValue | null>(null);

const ProductsAndServiceCategoryProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const value: ICtxValue = {
    states: { isLoading },
    actions: { setIsLoading },
    handlers: {},
  };

  return (
    <ProductsAndServiceCategoryContext value={value}>
      {children}
    </ProductsAndServiceCategoryContext>
  );
};

export {
  ProductsAndServiceCategoryProvider,
  ProductsAndServiceCategoryContext,
};
