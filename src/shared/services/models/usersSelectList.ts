import { IPagination } from "@/shared/constants/types";

interface IGetUsersSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
}

export { IGetUsersSelectListResponse };
