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

type IGetUserDetailRole = User | { key: number; label: string };

interface IGetUserDetailApiResponse
  extends Omit<IGetUserDetailResponse, "userRoles"> {
  userRoles: IGetUserDetailRole[];
}

const normalizeUserRoles = (roles: IGetUserDetailRole[]): User[] =>
  roles.map((role) => (typeof role === "number" ? role : (role.key as User)));

export {
  IGetUserDetailResponse,
  IGetUserDetailApiResponse,
  IGetUserDetailRole,
  normalizeUserRoles,
};
