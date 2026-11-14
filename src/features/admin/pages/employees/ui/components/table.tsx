import { useEffect } from "react";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";

import { useEmployeesCtx } from "../context/hooks";

import { IGetEmployeesResponse } from "../../services/models/employees";
import { IColumn } from "@/shared/ui/table/muiTable";
import { JobPositionLabels } from "@/shared/constants/enums/jobPosition";
// import { cn } from "@/shared/lib";
import { toggleEmployeeStatus } from "../../services";
import { ToggleButton } from "@/shared/ui/toggleButton";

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
      key: "positions",
      dataIndex: "positions",
      title: "نقش",
      render: (v?: { key: number; label: string }[]) => (
        <PopoverCol
          title={
            v?.length
              ? v
                  .map((p) => JobPositionLabels[p.key] ?? p.label ?? "-")
                  .join(", ")
              : "-"
          }
          maxLengthValue={25}
        />
      ),
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 120,
      render: (value, row) => (
        <div>
          {/* <PopoverCol
            title={value ? "فعال" : "غیرفعال"}
            maxLengthValue={25}
            className={cn(
              "text-white text-xs px-2 py-1 rounded-full",
              value ? "bg-green-500" : "bg-red-500",
            )}
            onClick={async () => {
              try {
                await toggleEmployeeStatus(row.employeeId);

                await getEmployeesList({});
              } catch (error) {
                console.error("خطا در تغییر وضعیت:", error);
              }
            }}
          /> */}

          <ToggleButton
            currentStatus={value}
            onToggle={async () => {
              try {
                await toggleEmployeeStatus(row.employeeId);

                await getEmployeesList({});
              } catch (error) {
                console.error("خطا در تغییر وضعیت:", error);
              }
            }}
          />
        </div>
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
