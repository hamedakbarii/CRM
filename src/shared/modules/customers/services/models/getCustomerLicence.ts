// types.ts

export interface ILicenseKeyModule {
  // اگر فیلدهای داخل آرایه licenseKeyModules را دارید اینجا اضافه کنید
  [key: string]: any;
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
  expirationDate: string;
  schedulingId: number;
  code: string | null;
  isActive: boolean;
  unlimited: boolean;
  isOnline: boolean;
  isSale: boolean;
  reserveAdminDescription: string;
  appVersion: string;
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
  // اگر فیلدهای دیگری مثل pagination در پاسخ اصلی دارید اینجا اضافه کنید
  pagination?: any;
}