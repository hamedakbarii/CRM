import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { ICONS } from "@/shared/constants/icons";
import {
  AccountType,
  AccountTypeLabel,
} from "@/shared/constants/enums/accountType";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { ILoadMoreParams } from "@/shared/constants/types";
import { EditableAutocomplete } from "@/features/employee/pages/SalesProspect/pages/details/components/EditableAutocomplete";
import { EditableField } from "@/features/employee/pages/SalesProspect/pages/details/components/editableField";
import { getProvinceSelectList } from "@/shared/services";
import { IGetProvinceSelectListResponse } from "@/shared/services/models/getProvinceSelectList";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "@/shared/ui/toast";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { editCustomer } from "../../../services";
import { IEditCustomerBody } from "../../../services/models/editCustomer";
import { IGetCustomerResponse } from "../../../services/models/getCustomer";

interface IProvinceOption extends IAutoCompleteUIOptions<string, number> {
  cities?: Array<{ id: number; name: string }>;
}

interface InfoFormValues {
  displayName: string;
  province?: number;
  iranCityId?: number;
  accountType?: number;
  managementFollowUp: number;
  status: number;
  phones: string;
  address: string;
  smsPrivateLineNumber: string;
  smsUserName: string;
  smsPassword: string;
}

interface InfoProps {
  customer: IGetCustomerResponse | null;
  onSaved: () => void;
}

const accountTypeOptions = Object.entries(AccountType)
  .filter(([, value]) => typeof value === "number")
  .map(([, value]) => ({
    label: AccountTypeLabel[value as AccountType],
    value: value as AccountType,
  }));

const yesNoOptions = [
  { label: "دارد", value: 1 },
  { label: "ندارد", value: 0 },
];

const statusOptions = [
  { label: "فعال", value: 1 },
  { label: "غیرفعال", value: 0 },
];

const parsePhones = (value: string) =>
  value
    .split(/[،,\n]/)
    .map((phone) => phone.trim())
    .filter(Boolean);

const buildDefaultValues = (
  customer: IGetCustomerResponse,
): InfoFormValues => ({
  displayName: customer.displayName ?? "",
  province: customer.iranProvinceId ?? undefined,
  iranCityId: customer.iranCityId ?? undefined,
  accountType: customer.accountType ?? undefined,
  managementFollowUp: customer.managementFollowUp ? 1 : 0,
  status: customer.status ? 1 : 0,
  phones: customer.phones?.join("، ") ?? "",
  address: customer.address ?? "",
  smsPrivateLineNumber: customer.smsPrivateLineNumber ?? "",
  smsUserName: customer.smsUserName ?? "",
  smsPassword: customer.smsPassword ?? "",
});

const buildLogo = (logo: unknown) => {
  if (!logo) return null;

  if (typeof logo === "object") {
    const value = logo as Record<string, any>;
    return {
      file: value.file ?? value.base64 ?? "",
      fileName: value.fileName ?? value.name ?? "logo",
      fileExtension:
        value.fileExtension ?? value.name?.split(".").pop() ?? "png",
    };
  }

  const value = String(logo);
  const fileNameWithExtension = value.split("/").pop() ?? "logo";
  const nameParts = fileNameWithExtension.split(".");
  const extension = nameParts.pop();

  return {
    file: value,
    fileName: nameParts.join(".") || "logo",
    fileExtension: extension ? `.${extension.toLowerCase()}` : ".png",
  };
};

const toEnumObjects = (values: unknown, key: string) => {
  if (!Array.isArray(values)) return undefined;

  return values
    .map((item) => {
      if (item && typeof item === "object" && key in item) {
        return { [key]: (item as Record<string, unknown>)[key] };
      }

      return { [key]: item };
    })
    .filter((item) => Object.values(item)[0] !== null && Object.values(item)[0] !== undefined);
};

const buildCustomerPayload = (
  customer: IGetCustomerResponse,
  values: InfoFormValues,
): IEditCustomerBody =>
  ({
    id: customer.customerId,
    userId: customer.userId,
    centerName: customer.centerName,
    userName: customer.userName,
    displayName: values.displayName.trim() || customer.displayName || "",
    accountType: Number(
      values.accountType ?? customer.accountType,
    ) as AccountType,
    iranCityId: values.iranCityId ?? customer.iranCityId ?? undefined,
    phones: parsePhones(values.phones),
    address: values.address || undefined,
    managementFollowUp: Boolean(values.managementFollowUp),
    status: Boolean(values.status),
    smsPrivateLineNumber: values.smsPrivateLineNumber || undefined,
    smsUserName: values.smsUserName || undefined,
    smsPassword: values.smsPassword || undefined,
    logo: buildLogo(customer.logo),
    files: Array.isArray(customer.files)
      ? customer.files.map((file) => ({
          file: file.file ?? "",
          fileName: file.fileName ?? "",
          fileExtension:
            file.file?.split(".").pop()?.toLowerCase() ?? file.filePath ?? "",
          pictureType: FolderFileTypes.User,
        }))
      : undefined,
    softwareStatusList: Array.isArray(customer.softwareStatus)
      ? customer.softwareStatus.map((item) => ({
          id: item.id ?? 0,
          softwareStatus: item.softwareStatus,
          updateById: item.updateById,
        }))
      : [],
    payments: Array.isArray(customer.payments)
      ? customer.payments.map((payment) => ({
          psbName: payment.psbName ?? undefined,
          description: payment.description ?? undefined,
          posDeviceIPAddress: payment.posDeviceIPAddress ?? undefined,
          terminalNumber: payment.terminalNumber ?? undefined,
          paymentMethod: payment.paymentMethod,
        }))
      : undefined,
    centerDetailsType: toEnumObjects(customer.centerDetailsType, "centerDetailsType") as any,
    departmentType: toEnumObjects(customer.departmentType, "departmentType") as any,
    centerType: customer.centerType ?? undefined,
    serviceType: customer.serviceType ?? undefined,
    serverType: customer.serverType ?? undefined,
    deploymentType: customer.deploymentType ?? undefined,
    purchaseDate: customer.purchaseDate ?? undefined,
    psbCompanyName: customer.psbCompanyName ?? undefined,
    posDeviceIPAddress: customer.posDeviceIPAddress ?? undefined,
    terminalNumber: customer.terminalNumber ?? undefined,
    smsNumberNotification: customer.smsNumberNotification ?? undefined,
    website: customer.website ?? undefined,
    nationalId: customer.nationalId ?? undefined,
    registrationNumber: customer.registrationNumber ?? undefined,
    uniqId: customer.uniqId ?? undefined,
    guideName: customer.guideName ?? undefined,
    guidePhone: customer.guidePhone ?? undefined,
    parsizLicenseId: customer.parsizLicenseId ?? 0,
    parsiztebId: customer.parsiztebId ?? "",
  }) as IEditCustomerBody;

export const Info = ({ customer, onSaved }: InfoProps) => {
  const [provinceOptions, setProvinceOptions] = useState<IProvinceOption[]>([]);
  const [cityOptions, setCityOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<InfoFormValues>({
    defaultValues: customer ? buildDefaultValues(customer) : undefined,
  });

  useEffect(() => {
    if (!customer) return;

    reset(buildDefaultValues(customer));
  }, [customer, reset]);

  const loadProvinceOptions = useCallback(
    async (
      params: ILoadMoreParams,
      signal?: AbortSignal,
    ): Promise<IGetProvinceSelectListResponse | undefined> => {
      try {
        const { data } = await getProvinceSelectList(
          {
            Q: params.searchedValue,
            PageNumber: params.PageNumber,
            PageSize: params.PageSize,
          },
          { signal },
        );

        if (!data) return undefined;

        const newOptions: IProvinceOption[] = data.list.map((item) => ({
          label: item.name,
          value: item.id,
          cities: item.cities,
        }));

        setProvinceOptions((previous) => {
          const merged =
            params.PageNumber === 1
              ? newOptions
              : [...previous, ...newOptions];

          return merged.filter(
            (item, index, self) =>
              index === self.findIndex((candidate) => candidate.value === item.value),
          );
        });

        return data;
      } catch (error) {
        console.error("Error loading provinces:", error);
        return undefined;
      }
    },
    [],
  );

  useEffect(() => {
    if (!customer?.iranProvinceId) return;

    let isActive = true;

    const loadCurrentProvince = async () => {
      try {
        const { data } = await getProvinceSelectList({
          Q: customer.iranProvinceName ?? undefined,
          PageNumber: 1,
          PageSize: 20,
        });

        if (!isActive || !data) return;

        const options: IProvinceOption[] = data.list.map((item) => ({
          label: item.name,
          value: item.id,
          cities: item.cities,
        }));

        setProvinceOptions(options);

        const currentProvince = options.find(
          (option) => option.value === customer.iranProvinceId,
        );

        setCityOptions(
          currentProvince?.cities?.map((city) => ({
            label: city.name,
            value: city.id,
          })) ?? [],
        );
      } catch (error) {
        console.error("Error loading current province:", error);
      }
    };

    void loadCurrentProvince();

    return () => {
      isActive = false;
    };
  }, [customer?.iranProvinceId, customer?.iranProvinceName]);

  useEffect(() => {
    const subscription = watch((values, { name }) => {
      if (name !== "province") return;

      setValue("iranCityId", undefined, { shouldDirty: true });

      const selectedProvince = provinceOptions.find(
        (option) => option.value === values.province,
      );

      setCityOptions(
        selectedProvince?.cities?.map((city) => ({
          label: city.name,
          value: city.id,
        })) ?? [],
      );
    });

    return () => subscription.unsubscribe();
  }, [provinceOptions, setValue, watch]);

  const { isPending, onSubmit } = useAbortableCall(
    async (values: InfoFormValues, { signal }) => {
      if (!customer) return;

      if (!values.displayName.trim()) {
        toast.warning("نام خلاصه مرکز الزامی است");
        return;
      }

      const { message } = await editCustomer(
        buildCustomerPayload(customer, values),
        { signal },
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);
      onSaved();
    },
    (error) => {
      console.error("ERROR_EDITING_CUSTOMER", error);
      toast.error("ویرایش اطلاعات مشتری با خطا مواجه شد");
    },
  );

  const getImageSrc = (src: string) => {
    if (!src) return "";
    if (src.startsWith("data:image")) return src;
    return `data:image/jpeg;base64,${src}`;
  };

  const fieldProps = useMemo(
    () => ({ control, errors }),
    [control, errors],
  );

  if (!customer)
    return <p className="p-3 text-center">اطلاعات مشتری یافت نشد</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="relative flex flex-col md:flex-row justify-evenly text-[14px] lg:text-[16px] py-5">
        <div className="flex justify-center">
          {customer.picture ? (
            <div className="relative size-24 rounded-full overflow-hidden">
              <img
                src={getImageSrc(customer.picture ?? "")}
                alt={customer.centerName}
                className="object-fill"
              />
            </div>
          ) : (
            <ICONS.NoImage className="size-32 text-gray-500" />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3 w-full md:w-5/6 text-xs">
          <EditableField
            label="نام خلاصه مرکز:"
            value={customer.displayName ?? ""}
            name="displayName"
            {...fieldProps}
          />

          <EditableAutocomplete
            label="استان"
            value={customer.iranProvinceId ?? undefined}
            name="province"
            options={provinceOptions}
            onLoadMore={loadProvinceOptions}
            getDisplayValue={(value) =>
              customer.iranProvinceName ?? String(value ?? "-")
            }
            {...fieldProps}
          />

          <EditableAutocomplete
            label="شهر"
            value={customer.iranCityId ?? undefined}
            name="iranCityId"
            options={cityOptions}
            getDisplayValue={(value) =>
              customer.iranCityName ?? String(value ?? "-")
            }
            {...fieldProps}
          />

          <EditableAutocomplete
            label="نیاز به پیگیری مدیریت:"
            value={customer.managementFollowUp ? 1 : 0}
            name="managementFollowUp"
            options={yesNoOptions}
            getDisplayValue={(value) => (Number(value) ? "دارد" : "ندارد")}
            {...fieldProps}
          />

          <EditableAutocomplete
            label="وضعیت:"
            value={customer.status ? 1 : 0}
            name="status"
            options={statusOptions}
            getDisplayValue={(value) => (Number(value) ? "فعال" : "غیرفعال")}
            {...fieldProps}
          />

          <EditableAutocomplete
            label="نقش:"
            value={customer.accountType ?? undefined}
            name="accountType"
            options={accountTypeOptions}
            getDisplayValue={(value) =>
              AccountTypeLabel[Number(value) as AccountType] ?? String(value)
            }
            {...fieldProps}
          />

          <EditableField
            label="تلفن‌ها:"
            value={customer.phones?.join("، ") ?? ""}
            name="phones"
            placeholder="شماره ها را با کاما جدا کنید"
            {...fieldProps}
          />

          <EditableField
            label="آدرس:"
            value={customer.address ?? ""}
            name="address"
            {...fieldProps}
          />

          <EditableField
            label="شماره پیامک اختصاصی:"
            value={customer.smsPrivateLineNumber ?? ""}
            name="smsPrivateLineNumber"
            {...fieldProps}
          />

          <EditableField
            label="نام کاربری پیامک:"
            value={customer.smsUserName ?? ""}
            name="smsUserName"
            {...fieldProps}
          />

          <EditableField
            label="رمز عبور پیامک:"
            value={customer.smsPassword ?? ""}
            name="smsPassword"
            {...fieldProps}
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-gray-100 px-5 py-3">
        <SubmitButtons
          isShowCancelBtn={false}
          loading={isPending}
          disabled={isPending}
        />
      </div>
    </form>
  );
};
