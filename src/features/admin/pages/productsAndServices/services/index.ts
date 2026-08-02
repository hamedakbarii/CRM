import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";

interface IGetProductsListParams {
  PageNumber?: number;
  PageSize?: number;
}

const getProductsList = async (params?: IGetProductsListParams) => {
  try {
    const res = await http.get<IResBase<any>>("V1/Product", {
      params: {
        PageNumber: params?.PageNumber,
        PageSize: params?.PageSize,
      },
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getProductById = async (id: number) => {
  try {
    const res = await http.get(`V1/Product/${id}`);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const addProductOrService = async (params: any, signal: AbortSignal) => {
  try {
    const res = await http.post<IResBase<any>>("V1/Product", params, {
      signal,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export { getProductsList, addProductOrService, getProductById };
