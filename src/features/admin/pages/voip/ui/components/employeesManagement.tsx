/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { DialogUI } from "@/shared/ui/dialogUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "@/shared/ui/toast";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { getEmployeeSelectList } from "@/shared/services";
import type { ILoadMoreParams } from "@/shared/constants/types";

import {
  addTenantEmployee,
  deleteTenantEmployee,
  getAllTenantEmployee,
} from "../../services";

type Employee = {
  id: number;
  employeeId: number;
  employeeName: string;
  extensionNumber: number;
};

type EmployeeOption = IAutoCompleteUIOptions<string, number>;

export default function EmployeesManagement({ activeTab }: { activeTab: any }) {
  const confirm = useConfirm();

  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [employeeOptions, setEmployeeOptions] = useState<EmployeeOption[]>([]);
  const [selectedEmployee, setSelectedEmployee] =
    useState<EmployeeOption | null>(null);
  const [extensionNumber, setExtensionNumber] = useState("");
  const [loadingAddEmployee, setLoadingAddEmployee] = useState(false);

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const res = await getAllTenantEmployee();
      // پاسخ سرور: { statusCode, data: [...] } و نام کارمند در فیلد name است
      const rawList: any[] = Array.isArray(res?.data)
        ? res.data
        : (res?.data?.list ?? res?.value ?? []);

      setEmployees(
        rawList.map((item) => ({
          id: item.id,
          employeeId: item.employeeId,
          employeeName: item.name ?? item.employeeName ?? "",
          extensionNumber: item.extensionNumber,
        })),
      );
    } catch (error) {
      console.error("Error fetching employees:", error);
      setEmployees([]);
    } finally {
      setLoadingEmployees(false);
    }
  };

  useEffect(() => {
    if (activeTab === "employees") {
      fetchEmployees();
    }
  }, [activeTab]);

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ): Promise<
    { list: { id: number; name: string }[]; pagination: any } | undefined
  > => {
    try {
      const res = await getEmployeeSelectList(
        {
          Q: params.searchedValue,
          PageNumber: params.PageNumber,
          PageSize: params.PageSize,
        },
        { signal },
      );

      const list = res?.data?.list ?? [];
      const newOptions: EmployeeOption[] = list.map((d) => ({
        label: d.employeeName,
        value: d.employeeId,
      }));

      setEmployeeOptions((prev) =>
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions],
      );

      return {
        list: list.map((d) => ({ id: d.employeeId, name: d.employeeName })),
        pagination: res?.data?.pagination ?? {
          totalCount: list.length,
          totalPages: 1,
          pageNumber: 1,
          pageSize: 10,
        },
      };
    } catch (error) {
      console.error("Error loading employees:", error);
      return undefined;
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
    setExtensionNumber("");
  };

  const handleAddEmployeeSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedEmployee) {
      toast.error("ابتدا کارمند را انتخاب کنید.");
      return;
    }

    if (!extensionNumber) {
      toast.error("شماره داخلی را وارد کنید.");
      return;
    }

    setLoadingAddEmployee(true);
    try {
      const res = await addTenantEmployee({
        employeeId: selectedEmployee.value,
        employeeName: selectedEmployee.label,
        extensionNumber: Number(extensionNumber),
      });

      if (res?.isSuccess === false) {
        toast.error(res?.message || "خطا در افزودن کارمند.");
        return;
      }

      toast.success(res?.message || "کارمند با موفقیت اضافه شد.");
      await fetchEmployees();
      handleCloseModal();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "خطا در افزودن کارمند.",
      );
    } finally {
      setLoadingAddEmployee(false);
    }
  };

  const handleDeleteEmployee = async (id: number) => {
    await confirm({
      description: "آیا از حذف این کارمند از سیستم تلفن مطمئن هستید؟",
    })
      .then(async () => {
        setLoadingEmployees(true);
        try {
          const res = await deleteTenantEmployee(id);

          if (res?.isSuccess === false) {
            toast.error(res?.message || "خطا در حذف کارمند.");
            return;
          }

          toast.success(res?.message || "کارمند حذف شد.");
          setEmployees((prev) => prev.filter((emp) => emp.id !== id));
        } catch (error: any) {
          toast.error(
            error?.response?.data?.message || "خطا در حذف کارمند.",
          );
        } finally {
          setLoadingEmployees(false);
        }
      })
      .catch(() => {
        /* لغو شد */
      });
  };

  const employeeColumns: IColumn<Employee>[] = [
    {
      title: "نام",
      key: "employeeName",
      dataIndex: "employeeName",
      align: "right",
      sortable: true,
    },
    {
      title: "شماره داخلی",
      key: "extensionNumber",
      dataIndex: "extensionNumber",
      align: "center",
      sortable: true,
    },
    {
      title: "شناسه",
      key: "employeeId",
      dataIndex: "employeeId",
      align: "center",
    },
    {
      title: "عملیات",
      key: "actions",
      align: "center",
      render: (_, record) => (
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => handleDeleteEmployee(record.id)}
            className="text-red-600 hover:text-red-800 text-xs font-medium"
          >
            حذف
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-gray-800">لیست کارمندان VoIP</h2>
      </div>

      <div className="relative h-[450px] w-full border border-gray-100 rounded-xl overflow-hidden bg-white">
        <MuiTable
          columns={employeeColumns}
          data={employees}
          rowKey="id"
          loading={loadingEmployees}
          onAddClick={() => setIsModalOpen(true)}
          disableInternalScroll={false}
          boxProps={{ className: "h-full !border-0" }}
        />
      </div>

      {isModalOpen && (
        <DialogUI
          open
          title="افزودن کارمند جدید"
          onClose={handleCloseModal}
          maxWidth="xs"
          contentClassName="!pt-4 !pb-16"
        >
          <form
            onSubmit={handleAddEmployeeSubmit}
            className="grid grid-cols-1 gap-3"
          >
            <AutocompleteUI
              label="کارمند"
              required
              disabled={loadingAddEmployee}
              selectOption={employeeOptions}
              value={selectedEmployee}
              onChange={(option) => setSelectedEmployee(option)}
              onLoadMore={loadEmployeeOptions}
              noOptionsText="کارمندی یافت نشد"
            />

            <TextFieldUI
              label="شماره داخلی (Extension)"
              required
              type="number"
              value={extensionNumber}
              onChange={(value) => numberCheck(value, setExtensionNumber)}
              disabled={loadingAddEmployee}
              dir="ltr"
              placeholder="مثال: 103"
            />

            <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2">
              <SubmitButtons
                loading={loadingAddEmployee}
                disabled={loadingAddEmployee}
                submitLabel="ثبت کارمند"
                cancelLabel="انصراف"
                onCancel={handleCloseModal}
              />
            </div>
          </form>
        </DialogUI>
      )}
    </div>
  );
}
