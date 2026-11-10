export interface ILoginBody {
  username: string;
  password: string;
}

export interface ILoginResponse {
  jwtToken: {
    token: string;
    expireDate: string;
  };
  roles?: {
    key: number;
    label: string;
  }[];
  tenants: {
    id: number;
    name: string;
    employeeRoles?: {
      key: number;
      label: string;
    }[];
  }[];
}

export interface ICustomerLoginResponse {
  jwtToke: ILoginResponse["jwtToken"];
}
