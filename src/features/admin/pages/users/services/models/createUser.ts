export interface ICreateUserBody {
  name: string;
  userName: string;
  email: string;
  password: string;
  phoneNumber?: string;
}
