import { IPagination } from "@/shared/constants/types";

interface IGetCustomerSystemAccessParams {
    CustomerId?: number;
}

interface IGetCustomerSystemAccessResponse {
    list: ICustomerSystemAccess[];
    pagination: IPagination;
    extraData: any;
}

export interface ICustomerSystemAccess {
    customerId: number;
    username: string;
    password: string;
    priority: number;
    type: number;
    createdAt: string;
}

export { IGetCustomerSystemAccessParams, IGetCustomerSystemAccessResponse }