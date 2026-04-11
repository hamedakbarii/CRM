import { AxiosRequestConfig } from "axios";
import { ICustomerSystemAccess, IEditCustomerSystemAccessParams, IGetCustomerSystemAccessParams, IGetCustomerSystemAccessResponse } from "./models/getSystemAccess";
import { IResBase } from "@/app/config/intereptor/base";
import http from "@/app/config/intereptor";

const getCustomerSystemAccess = async (
    params: IGetCustomerSystemAccessParams,
    config?: AxiosRequestConfig<any>
) => {
    const res = await http.get<IResBase<IGetCustomerSystemAccessResponse>>(
        "V1/CustomerSystemAccess",
        {
            ...config,
            params,
        }
    );

    return res.data;
};

const getCustomerSystemAccessById = async (
    id: number,
    config?: AxiosRequestConfig<any>
) => {
    const res = await http.get<IResBase<IGetCustomerSystemAccessResponse>>(
        `V1/CustomerSystemAccess/${id}`,
        config
    );
    return res.data;
};

const createCustomerSystemAccess = async (
    params: ICustomerSystemAccess,
    config?: AxiosRequestConfig<any>
) => {
    const res = await http.post<{ message: string; isSuccess: boolean }>(
        "V1/CustomerSystemAccess",
        params,
        config
    );
    return res.data;
};

const editCustomerSystemAccess = async (
    id: number,
    data: IEditCustomerSystemAccessParams,
    config?: AxiosRequestConfig<any>
) => {
    const res = await http.put<IResBase<IGetCustomerSystemAccessResponse>>(
        `V1/CustomerSystemAccess/${id}`,
        data,
        config
    );
    return res.data;
};

const deleteCustomerSystemAccess = async (
    id: number,
    config?: AxiosRequestConfig<any>
) => {
    const res = await http.delete<IResBase<null>>(
        `V1/CustomerSystemAccess/${id}`,
        config
    );
    return res.data;
};

export { getCustomerSystemAccess, createCustomerSystemAccess, getCustomerSystemAccessById, deleteCustomerSystemAccess, editCustomerSystemAccess }