import { useEffect } from "react";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";

import { useEmployeesCtx } from "../context/hooks";

import { IGetEmployeesResponse } from "../../services/models/employees";
import { IColumn } from "@/shared/ui/table/muiTable";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";

export const Table = () => {
  const {
    states: {
      isLoading,
      employeesList,
      selectedEmployee,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedEmployee },
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  useEffect(() => {
    getEmployeesList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetEmployeesResponse["list"][number]>[] = [
    {
      key: "employeeId",
      dataIndex: "employeeId",
      title: "کد",
      render: (v: number) => toPersianDigits(v),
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
      render: (v: JobPosition[]) => (
        <PopoverCol
          title={v.map((p) => JobPositionLabels[p]).join(", ") || "-"}
          maxLengthValue={25}
        />
      ),
    },
  ];

  return (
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
  );
};
