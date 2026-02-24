import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getEmployee, getEmployees } from "../../services";

import { ICtxValue } from "./interface";
import { IGetEmployeesResponse } from "../../services/models/employees";
import { IGetEmployeeResponse } from "../../services/models/employee";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { IJobPositionLabels, JobPosition } from "@/shared/constants/enums/jobPosition";

const EmployeesContext = createContext<ICtxValue | null>(null);

const EmployeesProvider = ({ children }: { children: React.ReactNode }) => {
  const [employeesList, setEmployeesList] =
    useState<IGetEmployeesResponse | null>(null);
  const [employee, setEmployee] = useState<IGetEmployeeResponse | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<
    IGetEmployeesResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");
  const [position, setPosition] = useState<ICustomAutoCompleteOptions<
    IJobPositionLabels,
    JobPosition
  > | null>(null);

  const { isPending: isGetEmployeesListLoading, onSubmit: getEmployeesList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setPosition(null);
          setName("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedEmployee(null);

        const { data } = await getEmployees(
          {
            Position: !reset
              ? position
                ? position.value
                : undefined
              : undefined,
            Name: !reset ? (name ? name : undefined) : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setEmployeesList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_EMPLOYEES_LIST", error)
    );

  const { isPending: isGetEmployeeByIdLoading, onSubmit: getEmployeeById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getEmployee(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setEmployee(data);
      },
      (error) => console.log(`ERROR_IN_GETTING_EMPLOYEE_BY_ID`, error)
    );

  const isLoading = isGetEmployeesListLoading || isGetEmployeeByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      employeesList,
      employee,
      selectedEmployee,
      pageNumber,
      pageSize,
      name,
      position,
    },
    actions: {
      setEmployee,
      setSelectedEmployee,
      setPageNumber,
      setPageSize,
      setName,
      setPosition,
    },
    handlers: {
      getEmployeesList,
      getEmployeeById,
    },
  };

  return <EmployeesContext value={values}>{children}</EmployeesContext>;
};

export { EmployeesContext, EmployeesProvider };
