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

export interface IGetSalesProspectByIdResponse {
  id: number;
  title: string;
  targetFullName: string;
  product: {
    id: number;
    name: string;
  };
  post: string;
  cellPhoneNumber: string;
  webAddress: string;
  source: null;
  businessCardPicture: null;
  salesProspectsStatus: null;
  employee: {
    employeeId: number;
    employeeName: string;
  };
  targetCompany: string;
  telephoneNumber: string;
  emailAddress: string;
  address: string;
  numberOfPersonnel: number;
  hasAnySoftwareYet: boolean;
  currentSoftwareName: string;
  rank: null;
  marketerName: string;
  notes: [];
  openedActivities: [];
  closedActivities: [];
}
