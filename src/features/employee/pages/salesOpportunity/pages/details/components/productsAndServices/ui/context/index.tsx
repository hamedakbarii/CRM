import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";

interface ICtxValue {
  states: { products: any };
  actions: { setProducts: Dispatch<SetStateAction<any>> };
  handlers: {};
}

const ProductsAndServicesOpportunityCtx = createContext<ICtxValue | null>(null);

const ProductsAndServicesOpportunityProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [products, setProducts] = useState<any[]>([]);

  const value: ICtxValue = {
    states: { products },
    actions: { setProducts },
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
