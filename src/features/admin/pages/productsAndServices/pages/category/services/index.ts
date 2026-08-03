import http from "@/app/config/intereptor";
import { ICreateCategory } from "./models/ICreateCategory";

const CreateProductCategory = async (
  params: ICreateCategory,
  signal: AbortSignal,
) => {
  try {
    const response = await http.post("V1/ProductCategory/Create", params, {
      signal,
    });
    return response;
  } catch (err) {
    console.log(err);
  }
};

const getAllProductCategories = async (signal: AbortSignal) => {
  try {
    const response = await http.get("V1/ProductCategory/GetAll", {
      signal,
    });
    return response.data;
  } catch (err) {
    console.log(err);
  }
};

const deletProductAndServiceCategory = async (id, signal: AbortSignal) => {
  try {
    const response = await http.delete(`V1/ProductCategory/Delete/${id}`, {
      signal,
    });
    return response.data;
  } catch (err) {
    console.log(err);
  }
};

export {
  CreateProductCategory,
  getAllProductCategories,
  deletProductAndServiceCategory,
};
