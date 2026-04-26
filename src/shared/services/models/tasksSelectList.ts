import { IPagination } from "@/shared/constants/types";

interface IGetTasksSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  picture: string | null;
  title: string;
  projectName: string;
  icon: string;
}

export { IGetTasksSelectListResponse };
