import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getProduct, getProducts } from "../../services";

import { ICtxValue } from "./interface";
import { IGetProductsResponse } from "../../services/models/getProducts";
import { IGetProductResponse } from "../../services/models/getProduct";

const ProductsContext = createContext<ICtxValue | null>(null);

const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
  const [productsList, setProductsList] = useState<IGetProductsResponse | null>(
    null
  );
  const [product, setProduct] = useState<IGetProductResponse | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<
    IGetProductsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  const { isPending: isGetProductsListLoading, onSubmit: getProductsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setCode("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedProduct(null);

        const { data } = await getProducts(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            Code: !reset ? (code ? code : undefined) : undefined,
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
      (error) => console.log("ERROR_IN_GETTING_PRODUCTS_LIST", error)
    );

  const { isPending: isGetProductLoading, onSubmit: getProductById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getProduct(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setProduct(data);
      },
      (error) => console.log("ERROR_IN_GETTING_PRODUCT", error)
    );

  const isLoading = isGetProductsListLoading || isGetProductLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      productsList,
      product,
      selectedProduct,
      pageNumber,
      pageSize,
      name,
      code
    },
    actions: {
      setProduct,
      setSelectedProduct,
      setPageNumber,
      setPageSize,
      setName,
      setCode
    },
    handlers: {
      getProductsList,
      getProductById,
    },
  };

  return <ProductsContext value={values}>{children}</ProductsContext>;
};

export { ProductsContext, ProductsProvider };
