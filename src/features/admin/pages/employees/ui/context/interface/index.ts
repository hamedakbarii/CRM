import { Dispatch, SetStateAction } from "react";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { IJobPositionLabels, JobPosition } from "@/shared/constants/enums/jobPosition";
import { IGetEmployeesResponse } from "../../../services/models/employees";
import { IGetEmployeeResponse } from "../../../services/models/employee";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  employeesList: IGetEmployeesResponse | null;
  employee: IGetEmployeeResponse | null;
  selectedEmployee: IGetEmployeesResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
  position: ICustomAutoCompleteOptions<IJobPositionLabels, JobPosition> | null;
}
interface IActions {
  setEmployee: Dispatch<SetStateAction<IGetEmployeeResponse | null>>;
  setSelectedEmployee: Dispatch<
    SetStateAction<IGetEmployeesResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setPosition: Dispatch<
    SetStateAction<ICustomAutoCompleteOptions<
      IJobPositionLabels,
      JobPosition
    > | null>
  >;
}
interface IHandlers {
  getEmployeesList: (values: { reset?: boolean }) => void;
  getEmployeeById: (id: number) => void;
}
