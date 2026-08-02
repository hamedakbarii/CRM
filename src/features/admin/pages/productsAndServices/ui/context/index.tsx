import { createContext, Dispatch, SetStateAction, useState } from "react";
import { getProductsList } from "../../services";

interface ICtxValue {
  states: {
    actions: { add: boolean };
    pageNumber: number | null;
    pageSize: number | null;
  };
  actions: {
    setActions: Dispatch<SetStateAction<any>>;
    setPageNumber: Dispatch<SetStateAction<number | null>>;
    setPageSize: Dispatch<SetStateAction<number | null>>;
  };
  handlers: { getProductsListAsync: any };
}

const ProductsAndServicesContext = createContext<ICtxValue | null>(null);

const ProductsAndServicesProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [actions, setActions] = useState({
    add: false,
  });
  const [pageNumber, setPageNumber] = useState<number | null>(null);
  const [pageSize, setPageSize] = useState<number | null>(null);

  const getProductsListAsync = async (params?: {
    PageNumber?: number;
    PageSize?: number;
  }) => {
    try {
      const res = await getProductsList(params);
      return res;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const value: ICtxValue = {
    states: { actions, pageNumber, pageSize },
    actions: { setActions, setPageNumber, setPageSize },
    handlers: { getProductsListAsync },
  };

  return (
    <ProductsAndServicesContext value={value}>
      {children}
    </ProductsAndServicesContext>
  );
};

export { ProductsAndServicesProvider, ProductsAndServicesContext };
