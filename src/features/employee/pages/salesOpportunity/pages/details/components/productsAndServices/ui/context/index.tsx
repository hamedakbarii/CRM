import { createContext, ReactNode } from "react";

interface ICtxValue {
  states: {};
  actions: {};
  handlers: {};
}

const ProductsAndServicesOpportunityCtx = createContext<ICtxValue | null>(null);

const ProductsAndServicesOpportunityProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const value: ICtxValue = {
    states: {},
    actions: {},
    handlers: {},
  };

  return (
    <ProductsAndServicesOpportunityCtx value={value}>
      {children}
    </ProductsAndServicesOpportunityCtx>
  );
};

export {
  ProductsAndServicesOpportunityProvider,
  ProductsAndServicesOpportunityCtx,
};
