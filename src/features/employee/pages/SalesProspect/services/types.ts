export interface IGetSalesProspectResponse {
  message: string;
  errors: any[];
  statusCode: number;
  list: IGetSalesProspectList[];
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

export interface ISendSmsToProspectBody {
  prospectIds?: number[];
  sendAll?: boolean;
  message: string;
  sendContact: boolean;
}

export interface IProspectSmsCalculation {
  totalPages: number;
  unitPageCost: number;
  totalCost: number;
  validMobileNumber: number;
  invalidMobilesNumber: number;
  duplicateMobilesNumber: number;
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
  source: {
    key: number;
    label: string;
  };
  businessCardPicture: null;
  salesProspectsStatus: {
    key: number;
    label: string;
  };
  employee: {
    employeeId: number;
    name: string;
  };
  targetCompany: string;
  telephoneNumber: string;
  emailAddress: string;
  address: string;
  numberOfPersonnel: number;
  hasAnySoftwareYet: boolean;
  currentSoftwareName: string;
  rank: {
    key: number;
    label: string;
  };
  marketerName: string;
  notes: [];
  openedActivities: [];
  closedActivities: [];
  province: {
    id: number;
    name: string;
  };
  city: {
    id: number;
    name: string;
  };
  converted: boolean;
  gender: string;
  positionInOrganization:
    | {
        key: number;
        label: string;
      }
    | number;
  createDate: string;
  opportunityId: number;
  personPrefix: {
    key: number;
    label: string;
  };
  salesProspectCreateReason: {
    key: number;
    label: string;
  };
}

export interface ISmartLeadPatient {
  patientId?: number;
  id?: number;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  cellPhoneNumber?: string;
  phoneNumber?: string;
  telephoneNumber?: string;
  nationalCode?: string;
  gender?: string;
  birthDate?: string;
  address?: string;
  emailAddress?: string;
  email?: string;
  lastReceptionDate?: string;
  clinicName?: string;
  centerName?: string;
  [key: string]: unknown;
}

export interface ISmartLeadResponse {
  list: ISmartLeadPatient[];
  pagination: {
    totalCount: number;
    totalPages: number;
    pageNumber: number;
    pageSize: number;
  };
  extraData?: unknown;
}
