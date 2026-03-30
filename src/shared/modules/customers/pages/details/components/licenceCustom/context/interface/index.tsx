// interface.ts

export interface ILicenseKeyModule {
  id: number;
  licenseKeyId: number;
  licenseKeyName: string | null;
  moduleId: number;
  moduleName: string;
}

export interface ILicenseData {
  id: number;
  licenseKey: string;
  customerId: number;
  productId: number;
  categoryId: number;
  categoryName: string;
  productName: string;
  categoryPlanName: string | null;
  totalDays: number;
  createBy: number;
  createDate: string;
  activationDate: string;
  expirationDate: string | null;
  schedulingId: number;
  code: string | null;
  isActive: boolean;
  unlimited: boolean;
  isOnline: boolean;
  isSale: boolean;
  reserveAdminDescription: string | null;
  appVersion: string | null;
  maxConcurentSystem: number;
  isDbCreated: boolean | null;
  numberOfUsers: number;
  planId: number | null;
  numberOfDoctors: number | null;
  numberOfPictures: number | null;
  licenseKeyModules: ILicenseKeyModule[];
}

export interface IGetLicensesResponse {
  list: ILicenseData[];
  pagination?: {
    pageNumber: number;
    pageSize: number;
    totalPages: number;
    totalCount: number;
  } | null; 
}