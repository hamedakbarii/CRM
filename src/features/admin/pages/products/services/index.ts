import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetProductsParams, IGetProductsResponse } from "./models/getProducts";
import { IGetProductResponse } from "./models/getProduct";
import { ICreateProductBody } from "./models/createProduct";
import { IEditProductBody } from "./models/editProduct";

const getProducts = async (
  params: IGetProductsParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetProductsResponse>>("V1/Product", {
    ...config,
    params,
  });

  return res.data;
};

const getProduct = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetProductResponse>>(
    `V1/Product/${id}`,
    config
  );
  return res.data;
};

const createProduct = async (
  body: ICreateProductBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>("V1/Product", body, config);
  return res.data;
};

const editProduct = async (
  body: IEditProductBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Product/${body.id}`,
    body,
    config
  );
  return res.data;
};

const toggleProduct = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.put<IResBase<null>>(`V1/Product/${id}/Toggle`, config);
  return res.data;
};

export { getProducts, getProduct, createProduct, editProduct, toggleProduct };
