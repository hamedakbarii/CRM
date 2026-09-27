export interface ILoginBody {
  username: string;
  password: string;
}

export interface ILoginResponse {
  jwtToken: {
    token: string;
    expireDate: string;
  };
  tenants: {
    id: number;
    name: string;
  }[];
}
