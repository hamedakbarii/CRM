import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface ICreateEmployeePicture {
  id: number;
  file: string;
  fileName: string;
  fileExtension: string;
}

export interface ICreateEmployeeBody {
  position: JobPosition[];
  name: string;
  email?: string;
  password: string;
  phoneNumber?: string | null;
  userName?: string | null;
  roles?: number[] | null;
  permission?: number[] | null;
  permissions?: string[] | null;
  contentPermissions?: string[] | null;
  picture?: ICreateEmployeePicture;
}
