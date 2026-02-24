import { User } from "@/shared/constants/enums";

export interface ILoginBody {
  username: string;
  password: string;
}

export interface ILoginResponse {
  jwtToken: {
    token: string;
    expireDate: string;
  };
  roles: User[];
}
