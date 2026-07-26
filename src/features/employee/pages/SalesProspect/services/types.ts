export interface IGetSalesProspectResponse {
  message: string;
  errors: any[];
  statusCode: number;
  data: {
    list: IGetSalesProspectList[];
    pagination: IGetSalesProspectPagination;
    extraData: null;
  };
}

export interface IGetSalesProspectList {
  id: number;
  title: string;
  targetFullName: string;
  targetCompany: string;
  cellPhoneNumber: string;
  salesProspectsStatus: string;
  [key: string]: any;
}

interface IGetSalesProspectPagination {
  totalCount: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
}
