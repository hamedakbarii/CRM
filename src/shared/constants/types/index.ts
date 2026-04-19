import { FieldValues, RegisterOptions, UseFormRegister } from "react-hook-form";

export type SearchParamsTypes = {
  q?: string;
  cityId?: string;
  expertiseId?: string;
};
export interface IReactFormHookProps {
  validation?: Pick<
    RegisterOptions<FieldValues>,
    "maxLength" | "minLength" | "validate" | "required"
  >;
  register?: UseFormRegister<FieldValues>;
  name?: string;
}

export interface ExpertiseResponse {
  id: number;
  title: string;
  customCodeId: number;
  customCode: string;
  specializedModules: any;
}

export interface IResGetDepartments {
  id: number;
  title: string;
  callServiceHost?: string;
}

export interface IAcademicDegree {
  id: number;
  title: string;
}

export enum Gender {
  Male = 1,
  Female = 2,
}

export interface PersianMonths {
  monthNumber: number;
  monthName: string;
  persianStartDate: string;
  persianEndDate: string;
  startDate: string;
  endDate: string;
}

export type IPagination = {
  totalCount: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
};

export interface ICustomFile {
  name: string;
  id: number;
  fileName: string;
  fileExtension: string;
  type: string;
  file: string;
  base64: string;
  readonly path: string;
}

export interface IFile {
  fileName: string;
  file: string;
  fileExtension: string;
  id: any;
  // name: string,
  // type: string,
  // base64: string,
  // path: string,
}

export type ILoadMoreParams = {
  searchedValue?: string;
  PageNumber?: number;
  PageSize?: number;
};

export interface ISelectListParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface ISelectListResponse {
  list: {
    id: number;
    name: string;
  }[];
  pagination: IPagination;
}

export interface IApiResponse<T = any> {
  list: T[];
  pagination?: any;
  message?: string;
  success?: boolean;

}