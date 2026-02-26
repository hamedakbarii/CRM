import { ICreateProductBody } from "./createProduct";

export interface IEditProductBody extends ICreateProductBody {
  id: number;
}
