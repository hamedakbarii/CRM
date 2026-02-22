import axios, { AxiosRequestConfig } from "axios";
import { ILoginBody, ILoginResponse } from "./models/login";
import { IResBase } from "@/config/intereptor/base";

class Auth_Services {
  public async Login(body: ILoginBody, config?: AxiosRequestConfig<any>) {
    const res = await axios.post<IResBase<ILoginResponse>>(
      "Account/Login",
      body,
      {
        ...config,
      }
    );
    return res.data;
  }
}

export { Auth_Services };
