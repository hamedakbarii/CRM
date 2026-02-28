export interface ICreateUserBody {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
}
