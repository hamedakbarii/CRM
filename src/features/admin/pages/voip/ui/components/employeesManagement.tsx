import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import {
  addTenantEmployee,
  deleteTenantEmployee,
  getAllTenantEmployee,
} from "../../services";
import { useEffect, useState } from "react";

type Employee = {
  id: number;
  employeeId: number;
  employeeName: string;
  extensionNumber: number;
};

type AddEmployeeData = {
  employeeId: number;
  employeeName: string;
  extensionNumber: number;
};

export default function EmployeesManagement({ activeTab }: { activeTab: any }) {
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newEmployee, setNewEmployee] = useState<AddEmployeeData>({
    employeeId: 0,
    employeeName: "",
    extensionNumber: 0,
  });
  const [employeeMessage, setEmployeeMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [loadingAddEmployee, setLoadingAddEmployee] = useState(false);

  const handleEmployeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewEmployee((prev) => ({
      ...prev,
      [name]: name === "employeeName" ? value : Number(value),
    }));
  };

  const handleAddEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAddEmployee(true);
    setEmployeeMessage(null);
    try {
      const res = await addTenantEmployee(newEmployee);
      if (res.isSuccess) {
        setEmployeeMessage({
          type: "success",
          text: "کارمند با موفقیت اضافه شد.",
        });
        fetchEmployees();
        setTimeout(() => {
          setIsModalOpen(false);
          setNewEmployee({
            employeeId: 0,
            employeeName: "",
            extensionNumber: 0,
          });
          setEmployeeMessage(null);
        }, 1500);
      }
    } catch (error: any) {
      setEmployeeMessage({
        type: "error",
        text: error?.response?.data?.message || "خطا در افزودن کارمند.",
      });
    } finally {
      setLoadingAddEmployee(false);
    }
  };

  const handleDeleteEmployee = async (id: number) => {
    if (!confirm("آیا از حذف این کارمند مطمئن هستید؟")) return;
    setLoadingEmployees(true);
    try {
      const res = await deleteTenantEmployee(id);
      if (res.isSuccess) {
        setEmployees((prev) => prev.filter((emp) => emp.id !== id));
      }
    } catch {
      alert("خطا در حذف کارمند");
    } finally {
      setLoadingEmployees(false);
    }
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
          <button className="text-blue-600 hover:text-blue-800 text-xs font-medium">
            ویرایش
          </button>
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

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const res = await getAllTenantEmployee();
      if (res.isSuccess && res.value) {
        setEmployees(res.value);
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
    } finally {
      setLoadingEmployees(false);
    }
  };

  useEffect(() => {
    if (activeTab === "employees") {
      fetchEmployees();
    }
  }, [activeTab]);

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                افزودن کارمند جدید
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddEmployeeSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  شناسه کارمند (Employee ID)
                </label>
                <input
                  type="number"
                  name="employeeId"
                  value={newEmployee.employeeId || ""}
                  onChange={handleEmployeeChange}
                  required
                  className="w-full border-gray-300 rounded-lg shadow-sm p-2.5 border focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-left"
                  dir="ltr"
                  placeholder="مثال: 3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  نام کارمند (Employee Name)
                </label>
                <input
                  type="text"
                  name="employeeName"
                  value={newEmployee.employeeName}
                  onChange={handleEmployeeChange}
                  required
                  className="w-full border-gray-300 rounded-lg shadow-sm p-2.5 border focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  placeholder="مثال: محمد حسینی"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  شماره داخلی (Extension)
                </label>
                <input
                  type="number"
                  name="extensionNumber"
                  value={newEmployee.extensionNumber || ""}
                  onChange={handleEmployeeChange}
                  required
                  className="w-full border-gray-300 rounded-lg shadow-sm p-2.5 border focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-left"
                  dir="ltr"
                  placeholder="مثال: 103"
                />
              </div>

              {employeeMessage && (
                <div
                  className={`p-3.5 rounded-lg text-sm font-medium mt-4 ${employeeMessage.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
                >
                  {employeeMessage.text}
                </div>
              )}

              <div className="pt-6 mt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 px-5 rounded-lg transition-colors font-medium"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={loadingAddEmployee}
                  className="bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-6 rounded-lg shadow-sm transition-all disabled:opacity-50 font-medium"
                >
                  {loadingAddEmployee ? "در حال ارسال..." : "ثبت کارمند"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
