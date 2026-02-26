import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getProducts } from "../../services";

import { ICtxValue } from "./interface";
import { IGetProductsResponse } from "../../services/models/getProducts";

const ProductsContext = createContext<ICtxValue | null>(null);

const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
  const [productsList, setProductsList] = useState<IGetProductsResponse | null>(
    null
  );
  const [selectedProduct, setSelectedProduct] = useState<
    IGetProductsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  const { isPending: isGetProductsListLoading, onSubmit: getProductsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedProduct(null);

        const { data } = await getProducts(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setProductsList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_Products_LIST", error)
    );

  const isLoading = isGetProductsListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      productsList,
      selectedProduct,
      pageNumber,
      pageSize,
      name,
    },
    actions: {
      setSelectedProduct,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getProductsList,
    },
  };

  return <ProductsContext value={values}>{children}</ProductsContext>;
};

export { ProductsContext, ProductsProvider };
