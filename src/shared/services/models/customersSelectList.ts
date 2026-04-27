import { IPagination } from "@/shared/constants/types";

interface IGetCustomersSelectListResponse {
  list: CustomerListItem[];
  pagination: IPagination;
}

interface CustomerListItem {
  id: number;
  name: string;
  picture: string | null;
}

export { IGetCustomersSelectListResponse };
