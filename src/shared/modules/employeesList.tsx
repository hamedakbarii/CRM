import { useEffect, useMemo, useState } from "react";
import { Checkbox } from "@mui/material";

import { getEmployees } from "@/features/admin/pages/employees/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { cn } from "../lib";

import MuiTable from "@/shared/ui/table/muiTable";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";

import { IColumn } from "@/shared/ui/table/muiTable";
import {
  IJobPositionLabels,
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IGetEmployeesResponse } from "@/features/admin/pages/employees/services/models/employees";
import { ICONS } from "../constants/icons";

interface EmployeesListProps {
  disabled?: boolean;
  value: number[];
  onChange: (id: number[]) => Promise<void> | void;
}

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

export const EmployeesList = ({
  disabled,
  value,
  onChange,
}: EmployeesListProps) => {
  const [employeesList, setEmployeesList] =
    useState<IGetEmployeesResponse | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<
    IGetEmployeesResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");
  const [position, setPosition] = useState<IAutoCompleteUIOptions<
    IJobPositionLabels,
    JobPosition
  > | null>(null);
  const selectedAll = useMemo(() => {
    if (value.length === 0 || !employeesList) return false;

    return employeesList.list.every((s) => value.includes(s.employeeId));
  }, [employeesList, value]);

  const { isPending: isLoading, onSubmit: getEmployeesList } = useAbortableCall(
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

  const handleSelect = (id: number, checked: boolean) => {
    if (checked) {
      const newList = [...value, id];

      return onChange(newList);
    }

    const newList = value.filter((s) => s !== id);

    return onChange(newList);
  };

  const handleSelectAll = (checked: boolean) => {
    if (!employeesList) return;

    const ids = employeesList.list.map((item) => item.employeeId);
    if (checked) {
      const newList = [...new Set([...value, ...ids])];

      return onChange(newList);
    }

    const newList = value.filter((s) => !ids.includes(s));

    return onChange(newList);
  };

  useEffect(() => {
    getEmployeesList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetEmployeesResponse["list"][number]>[] = [
    {
      key: "employeeId",
      dataIndex: "employeeId",
      width: 40,
      title: (
        <Checkbox
          disabled={disabled}
          size="small"
          color="primary"
          checked={selectedAll}
          onChange={(_, checked) => handleSelectAll(checked)}
          className="!bg-gray-100 !rounded-sm !p-0"
        />
      ),
      render: (v) => (
        <Checkbox
          disabled={disabled}
          size="small"
          color="primary"
          checked={value.some((s) => s === v)}
          onChange={(_, checked) => handleSelect(v, checked)}
        />
      ),
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "نام",
    },
    {
      key: "position",
      dataIndex: "position",
      title: "نقش",
      render: (v: number) => JobPositionLabels[v],
    },
  ];

  return (
    <div className="space-y-1 w-full h-11/12">
      <div className="flex flex-col sm:flex-row items-center gap-2 sm:max-w-lg">
        <TextFieldUI
          fullWidth
          disabled={disabled || isLoading}
          label="نام مشتری"
          value={name}
          onChange={setName}
        />
        <AutocompleteUI
          fullWidth
          disabled={disabled || isLoading}
          label="نقش"
          selectOption={positionOptions}
          value={position}
          onChange={setPosition}
        />
        <ButtonUI
          disabled={disabled || isLoading}
          type="button"
          className="size-fit w-full sm:w-fit !px-3 !py-2.5 !min-w-fit"
          onClick={() => getEmployeesList({})}
        >
          {isLoading ? (
            <ICONS.Loader className="size-4 animate-spin" />
          ) : (
            <ICONS.Search className="size-4" />
          )}
        </ButtonUI>
        <ButtonUI
          disabled={disabled || isLoading}
          type="button"
          className="!min-w-fit w-full sm:w-fit !px-3 !py-2.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          onClick={() => getEmployeesList({ reset: true })}
        >
          <ICONS.Refresh
            className={cn(
              "size-4",
              isLoading ? "animate-spin" : "text-sky-600"
            )}
          />
        </ButtonUI>
      </div>
      <div className="h-full">
        <MuiTable
          loading={isLoading}
          rowKey="employeeId"
          columns={columns}
          data={employeesList?.list ?? []}
          selectedRow={selectedEmployee}
          pageNumber={employeesList?.pagination.pageNumber}
          totalPages={employeesList?.pagination.totalPages}
          totalCount={employeesList?.pagination.totalCount}
          pageSize={employeesList?.pagination.pageSize}
          onClick={setSelectedEmployee}
          onPaginationLoad={(pn, ps) => {
            setPageNumber(pn + 1);
            setPageSize(ps);
          }}
        />
      </div>
    </div>
  );
};
