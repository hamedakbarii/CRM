export interface ICreateUserBody {
  name: string;
  userName?: string;
  email?: string;
  password: string;
  phoneNumber?: string;
  picture?: {
    id: number;
    file: string;
    fileName: string;
    fileExtension: string;
  };
  roles: number[] | null | undefined;
}
