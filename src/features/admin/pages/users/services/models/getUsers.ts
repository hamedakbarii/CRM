import { IPagination } from "@/shared/constants/types";

interface IGetUsersParams {
  Name?: string;
  Email?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetUsersResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  userId: number;
  name: string;
  email: string;
  phoneNumber: string | null;
}

export { IGetUsersParams, IGetUsersResponse };
