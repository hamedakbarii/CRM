import { User } from "@/shared/constants/enums";

interface IGetUserDetailResponse {
  userId: number;
  name: string;
  userName: string;
  phoneNumber: string | null;
  email: string | null;
  picture: string;
  customerId: number | null;
  employeeId: number | null;
  userRoles: User[];
}

export { IGetUserDetailResponse };
