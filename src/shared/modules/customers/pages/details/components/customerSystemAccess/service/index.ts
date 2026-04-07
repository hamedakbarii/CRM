import { AxiosRequestConfig } from "axios";
import { ICustomerSystemAccess, IGetCustomerSystemAccessParams, IGetCustomerSystemAccessResponse } from "./models/getSystemAccess";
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

export { getCustomerSystemAccess, createCustomerSystemAccess }