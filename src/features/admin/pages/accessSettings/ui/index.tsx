import { useEffect, useMemo, useRef, useState } from "react";
import { Typography } from "@mui/material";

import Container from "@/shared/modules/container";
import toast from "@/shared/ui/toast";

import {
  editEmployee,
  getEmployee,
  getEmployees,
  getPremissions,
} from "@/features/admin/pages/employees/services";
import { IGetEmployeesResponse } from "@/features/admin/pages/employees/services/models/employees";
import {
  IGetEmployeeResponse,
  IPermissions,
} from "@/features/admin/pages/employees/services/models/employee";

import { EmployeeList } from "./components/employeeList";
import { PermissionsPanel } from "./components/permissionsPanel";

const EMPLOYEE_PAGE_SIZE = 1000;

const AccessSettingsPage = () => {
  const [employees, setEmployees] = useState<IGetEmployeesResponse["list"]>([]);
  const [permissions, setPermissions] = useState<IPermissions[]>([]);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null,
  );
  const [selectedEmployee, setSelectedEmployee] =
    useState<IGetEmployeeResponse | null>(null);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);

  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);
  const [isLoadingEmployee, setIsLoadingEmployee] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const selectionRequestRef = useRef(0);

  // ─── Initial Data ─────────────────────────────────────────────

  useEffect(() => {
    const controller = new AbortController();

    const loadInitialData = async () => {
      setIsLoadingEmployees(true);
      setIsLoadingPermissions(true);

      const [employeesResult, permissionsResult] = await Promise.allSettled([
        getEmployees(
          { PageNumber: 1, PageSize: EMPLOYEE_PAGE_SIZE },
          { signal: controller.signal },
        ),
        getPremissions(),
      ]);

      if (controller.signal.aborted) return;

      if (employeesResult.status === "fulfilled") {
        setEmployees(employeesResult.value.data?.list ?? []);
      } else {
        console.error(
          "ERROR_IN_GETTING_EMPLOYEES_LIST",
          employeesResult.reason,
        );
      }

      if (permissionsResult.status === "fulfilled") {
        const list = permissionsResult.value?.data;
        setPermissions(Array.isArray(list) ? list : []);
      } else {
        console.error(
          "ERROR_IN_GETTING_EMPLOYEE_PERMISSIONS",
          permissionsResult.reason,
        );
      }

      setIsLoadingEmployees(false);
      setIsLoadingPermissions(false);
    };

    void loadInitialData();

    return () => controller.abort();
  }, []);

  // ─── Selected Employee ────────────────────────────────────────

  const handleSelectEmployee = async (employeeId: number) => {
    if (employeeId === selectedEmployeeId) return;

    const requestId = ++selectionRequestRef.current;

    setSelectedEmployeeId(employeeId);
    setSelectedEmployee(null);
    setSelectedCodes([]);
    setIsLoadingEmployee(true);

    try {
      const response = await getEmployee(employeeId);

      if (requestId !== selectionRequestRef.current) return;

      if (!response.data) {
        setSelectedEmployeeId(null);
        return;
      }

      setSelectedEmployee(response.data);
      setSelectedCodes(response.data.permissions ?? []);
    } catch (error) {
      if (requestId !== selectionRequestRef.current) return;

      console.error("ERROR_IN_GETTING_EMPLOYEE_BY_ID", error);
      setSelectedEmployeeId(null);
    } finally {
      if (requestId === selectionRequestRef.current) {
        setIsLoadingEmployee(false);
      }
    }
  };

  // ─── Dirty State ──────────────────────────────────────────────

  const isDirty = useMemo(() => {
    if (!selectedEmployee) return false;

    const originalCodes = selectedEmployee.permissions ?? [];

    if (originalCodes.length !== selectedCodes.length) return true;

    const originalSet = new Set(originalCodes);
    return selectedCodes.some((code) => !originalSet.has(code));
  }, [selectedEmployee, selectedCodes]);

  // ─── Actions ──────────────────────────────────────────────────

  const handleReset = () => {
    setSelectedCodes(selectedEmployee?.permissions ?? []);
  };

  const handleSave = async () => {
    if (!selectedEmployee || !isDirty || isSaving) return;

    setIsSaving(true);

    try {
      const response = await editEmployee({
        id: selectedEmployee.employeeId,
        position: (selectedEmployee.position ?? []).map((item) => item.key),
        userId: selectedEmployee.userId,
        email: selectedEmployee.email ?? "",
        phoneNumber: selectedEmployee.phoneNumber ?? "",
        name: selectedEmployee.employeeName ?? "",
        permissions: selectedCodes,
        contentPermissions: selectedEmployee.contentPermissions ?? [],
      });

      setSelectedEmployee((prev) =>
        prev ? { ...prev, permissions: selectedCodes } : prev,
      );
      setEmployees((prev) =>
        prev.map((item) =>
          item.employeeId === selectedEmployee.employeeId
            ? { ...item, permissions: selectedCodes }
            : item,
        ),
      );

      toast.success(
        response.message || "دسترسی‌های کارمند با موفقیت ذخیره شد.",
      );
    } catch (error) {
      console.error("ERROR_IN_UPDATING_EMPLOYEE_PERMISSIONS", error);
      toast.error("خطا در ذخیره دسترسی‌ها.");
    } finally {
      setIsSaving(false);
    }
  };

  // ─── UI ───────────────────────────────────────────────────────

  return (
    <Container className="h-screen overflow-auto">
      <div className="space-y-4">
        <div>
          <Typography variant="h6" className="!font-bold !text-gray-800">
            تنظیمات سطح دسترسی
          </Typography>
          <Typography variant="body2" className="!text-gray-500 !mt-1">
            کارمند مورد نظر را انتخاب کنید و دسترسی‌های او را مدیریت کنید.
          </Typography>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
          <EmployeeList
            employees={employees}
            isLoading={isLoadingEmployees}
            selectedEmployeeId={selectedEmployeeId}
            onSelect={handleSelectEmployee}
          />

          <PermissionsPanel
            key={selectedEmployeeId ?? "empty"}
            employee={selectedEmployee}
            permissions={permissions}
            selectedCodes={selectedCodes}
            isDirty={isDirty}
            isLoadingEmployee={isLoadingEmployee}
            isLoadingPermissions={isLoadingPermissions}
            isSaving={isSaving}
            onChange={setSelectedCodes}
            onReset={handleReset}
            onSave={handleSave}
          />
        </div>
      </div>
    </Container>
  );
};

export default AccessSettingsPage;
