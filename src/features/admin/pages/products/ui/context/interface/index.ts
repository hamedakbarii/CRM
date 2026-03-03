import { Dispatch, SetStateAction } from "react";
import { IGetProductsResponse } from "../../../services/models/getProducts";
import { IGetProductResponse } from "../../../services/models/getProduct";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  productsList: IGetProductsResponse | null;
  product: IGetProductResponse | null;
  selectedProduct: IGetProductsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
  code: string;
}
interface IActions {
  setProduct: Dispatch<SetStateAction<IGetProductResponse | null>>;
  setSelectedProduct: Dispatch<
    SetStateAction<IGetProductsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setCode: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getProductsList: (values: { reset?: boolean }) => void;
  getProductById: (id: number) => void;
}
