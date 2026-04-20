import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetSupportAndContractsParams } from "./models/IGetSupportAndContracts";
import { ICreateCustomerContactBody } from "./models/ICreateCustomerContract";
import { IEditCustomerContactBody } from "./models/IEditCustomerContract";

const getSupportAndContracts = async (
  params: IGetSupportAndContractsParams,
  config: AxiosRequestConfig
) => {
  try {
    const res = await http.get<IResBase<any>>("/V1/ContractSupport", {
      ...config,
      params,
    });

    if (!res || !res.data) return;

    return res.data.data;
  } catch (error) {
    console.log("an error accured during opeation", error);
  }
};

const createSupportContract = async (
  body: ICreateCustomerContactBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>(
    "V1/ContractSupport",
    body,
    config
  );
  return res.data;
};

const editSupportContract = async (
  body: IEditCustomerContactBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/ContractSupport/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteSupportContract = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/ContractSupport/${id}`,
    config
  );
  return res.data;
};

const toggleSupportAndContractStatus = async(id : number , config? : AxiosRequestConfig)=>{
  try{
    const res = await http.put(`V1/ContractSupport/${id}/toggle` , {...config})

    if(!res) return

    return res

  }catch(error){
    console.log("an error accured during opeation", error);
    return null
  }
}

export {
  getSupportAndContracts,
  createSupportContract,
  editSupportContract,
  deleteSupportContract,
  toggleSupportAndContractStatus
};
