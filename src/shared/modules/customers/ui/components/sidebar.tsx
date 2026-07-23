import { useState } from "react";

import { getIranCitySelectList } from "@/shared/services";

import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";

import { useCustomersCtx } from "../context/hooks";

import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  AccountType,
  AccountTypeLabel,
} from "@/shared/constants/enums/accountType";
import {
  CenterTypes,
  CenterTypesLabel,
} from "@/shared/constants/enums/centerTypes";
import {
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";
import {
  ServiceTypes,
  ServiceTypesLabel,
} from "@/shared/constants/enums/serviceTypes";
import {
  ServerTypes,
  ServerTypesLabel,
} from "@/shared/constants/enums/serverTypes";
import { Status, StatusLabel } from "@/shared/constants/enums/status";
import {
  CenterDetailsTypes,
  CenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import {
  DepartmentTypes,
  DepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

const accountTypeOptions = Object.entries(AccountType)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: AccountTypeLabel[v as AccountType],
    value: v as AccountType,
  }));
const centerTypesOptions = Object.entries(CenterTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: CenterTypesLabel[v as CenterTypes],
    value: v as CenterTypes,
  }));
const softwareStatusOptions = Object.entries(SoftwareStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: SoftwareStatusLabel[v as SoftwareStatus],
    value: v as SoftwareStatus,
  }));
const serviceTypesOptions = Object.entries(ServiceTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ServiceTypesLabel[v as ServiceTypes],
    value: v as ServiceTypes,
  }));
const serverTypesOptions = Object.entries(ServerTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ServerTypesLabel[v as ServerTypes],
    value: v as ServerTypes,
  }));
const statusOptions = Object.entries(Status)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: StatusLabel[v as Status],
    value: v as Status,
  }));
const managementFollowUpOptions = Object.entries(Status)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: (v as Status) ? "دارد" : "ندارد",
    value: v as Status,
  }));
const centerDetailsTypesOptions = Object.entries(CenterDetailsTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: CenterDetailsTypesLabel[v as CenterDetailsTypes],
    value: v as CenterDetailsTypes,
  }));
const departmentTypesOptions = Object.entries(DepartmentTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: DepartmentTypesLabel[v as DepartmentTypes],
    value: v as DepartmentTypes,
  }));

export const Sidebar = () => {
  const {
    states: {
      isLoading,
      name,
      accountType,
      centerType,
      iranCity,
      guideName,
      softwareStatus,
      serviceType,
      serverType,
      uniqueId,
      status,
      managementFollowUp,
      centerDetailsTypes,
      departmentTypes,
      duePurchesDateRange,
      contactName,
      contactPhone,
    },
    actions: {
      setName,
      setAccountType,
      setCenterType,
      setIranCity,
      setGuideName,
      setSoftwareStatus,
      setServiceType,
      setServerType,
      setUniqueId,
      setStatus,
      setManagementFollowUp,
      setCenterDetailsTypes,
      setDepartmentTypes,
      setDuePurchesDateRange,
      setContactName,
      setContactPhone,
    },
    handlers: { getCustomersList, handlePersistParams },
  } = useCustomersCtx();

  const [iranCityOptions, setIranCityOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadIranCityOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getIranCitySelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setIranCityOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  return (
    <SidebarFilter
      disabled={isLoading}
      onSearch={() => {
        handlePersistParams();
        getCustomersList({
          productId: null
        });
      }}
    >
      <div className="overflow-auto flex flex-col gap-2">
        <TextFieldUI
          disabled={isLoading}
          label="نام مشتری"
          value={name}
          onChange={setName}
        />
        <AutocompleteUI
          disabled={isLoading}
          label="نوع حساب"
          selectOption={accountTypeOptions}
          value={
            accountTypeOptions.find((o) => o.value === accountType) || null
          }
          onChange={(o) => setAccountType(o ? o.value : null)}
        />
        <AutocompleteUI
          disabled={isLoading}
          label="نوع مرکز"
          selectOption={centerTypesOptions}
          value={centerTypesOptions.find((o) => o.value === centerType) || null}
          onChange={(o) => setCenterType(o ? o.value : null)}
        />
        <AutocompleteUI
          disabled={isLoading}
          label="شهر"
          selectOption={iranCityOptions}
          value={iranCity}
          onChange={setIranCity}
          onLoadMore={loadIranCityOptions}
        />
        <TextFieldUI
          disabled={isLoading}
          label="نام راهبر"
          value={guideName}
          onChange={setGuideName}
        />
        <AutocompleteUI
          disabled={isLoading}
          label="وضعیت نرم افزار"
          selectOption={softwareStatusOptions}
          value={
            softwareStatusOptions.find((o) => o.value === softwareStatus) ||
            null
          }
          onChange={(o) => setSoftwareStatus(o ? o.value : null)}
        />
        <AutocompleteUI
          disabled={isLoading}
          label="نوع سرویس"
          selectOption={serviceTypesOptions}
          value={
            serviceTypesOptions.find((o) => o.value === serviceType) || null
          }
          onChange={(o) => setServiceType(o ? o.value : null)}
        />
        <DatePickerUI
          fullWidth
          disabled={isLoading}
          mode="range"
          label="بازه خرید نرم افزار"
          value={duePurchesDateRange}
          onChange={(v) => setDuePurchesDateRange(v as DayRange)}
        />
        <AutocompleteUI
          disabled={isLoading}
          label="نوع سرور"
          selectOption={serverTypesOptions}
          value={serverTypesOptions.find((o) => o.value === serverType) || null}
          onChange={(o) => setServerType(o ? o.value : null)}
        />
        <TextFieldUI
          disabled={isLoading}
          label="شناسه یکتا"
          value={uniqueId}
          onChange={setUniqueId}
        />
        <AutocompleteUI
          disabled={isLoading}
          label="وضعیت"
          selectOption={statusOptions}
          value={statusOptions.find((o) => o.value === status) || null}
          onChange={(o) => setStatus(o ? o.value : null)}
        />

        <AutocompleteUI
          disabled={isLoading}
          label="نیاز به پیگیری مدیر"
          selectOption={managementFollowUpOptions}
          value={
            managementFollowUpOptions.find(
              (o) => o.value === managementFollowUp,
            ) || null
          }
          onChange={(o) => setManagementFollowUp(o ? o.value : null)}
        />
        <AutocompleteMultipleUI
          disabled={isLoading}
          label="جزئیات مرکز"
          selectOption={centerDetailsTypesOptions}
          value={centerDetailsTypes}
          onChange={setCenterDetailsTypes}
        />
        <AutocompleteMultipleUI
          disabled={isLoading}
          label="جزئیات بخش های مرکز"
          selectOption={departmentTypesOptions}
          value={departmentTypes}
          onChange={setDepartmentTypes}
        />
        <TextFieldUI
          disabled={isLoading}
          label="نام مخاطب"
          value={contactName}
          onChange={setContactName}
        />
        <TextFieldUI
          disabled={isLoading}
          label="شماره تلفن مخاطب"
          value={contactPhone}
          onChange={setContactPhone}
        />
      </div>
    </SidebarFilter>
  );
};
