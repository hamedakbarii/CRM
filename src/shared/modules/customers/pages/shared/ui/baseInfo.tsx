import { z } from "zod";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Checkbox, FormControlLabel } from "@mui/material";

// import fileHelper from "@/shared/lib/helper/fileHelper";
import { getProvinceSelectList } from "@/shared/services";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { TagInputUI } from "@/shared/ui/tagInputUI";
import { FormField } from "@/shared/ui/formField";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PopoverCol } from "@/shared/ui/popoverCol";

import {
  AccountType,
  AccountTypeLabel,
} from "@/shared/constants/enums/accountType";
import { AddCustomerSchema } from "../schema";
import { ICONS } from "@/shared/constants/icons";
import {
  CenterTypes,
  CenterTypesLabel,
} from "@/shared/constants/enums/centerTypes";
import {
  CenterDetailsTypes,
  CenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import {
  DepartmentTypes,
  DepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import {
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IGetProvinceSelectListResponse } from "@/shared/services/models/getProvinceSelectList";
import { LogoUpload } from "../../[customerId]/components/LogoUpload";

interface BaseInfoProps {
  disabled?: boolean;
}

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

const centerTypesOptions = Object.entries(CenterTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: CenterTypesLabel[v as CenterTypes],
    value: v as CenterTypes,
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
const accountTypeOptions = Object.entries(AccountType)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: AccountTypeLabel[v as AccountType],
    value: v as AccountType,
  }));
const softwareStatusOptions = Object.entries(SoftwareStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: SoftwareStatusLabel[v as SoftwareStatus],
    value: v as SoftwareStatus,
  }));
type IForm = z.infer<typeof AddCustomerSchema>;

export const BaseInfo = ({ disabled }: BaseInfoProps) => {
  const {
    control,
    formState: { errors },
    setValue,
    watch
  } = useFormContext<IForm>();

  const [provinceOptions, setProvinceOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [cityOptions, setCityOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [provinces, setProvinces] =
    useState<IGetProvinceSelectListResponse | null>(null);

  const loadProvinceOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getProvinceSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) {
      setProvinces(null);
      return;
    }

    const newOptions = data.list.map((item) => ({
      label: item.name,
      value: item.id,
    }));

    setProvinces(data);
    setProvinceOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  // const loadCityOptions = (
  //   province: IAutoCompleteUIOptions<string, number> | null
  // ) => {
  //   if (!province || !provinces) {
  //     setValue("city", null);
  //     return setCityOptions([]);
  //   }

  //   const targetProvince = provinces.list.find((p) => p.id === province.value);
  //   if (!targetProvince) return [];

  //   const options = targetProvince.cities.map((c) => ({
  //     label: c.name,
  //     value: c.id,
  //   }));

  //   setCityOptions(options);
  // };

  const loadCityOptions = (
    province: IAutoCompleteUIOptions<string, number> | null,
    autoSelectFirst: boolean = true
  ) => {
    if (!province || !provinces) {
      setValue("city", null);
      setCityOptions([]);
      return;
    }

    const targetProvince = provinces.list.find((p) => p.id === province.value);
    if (!targetProvince) {
      setCityOptions([]);
      return;
    }

    const options = targetProvince.cities.map((c) => ({
      label: c.name,
      value: c.id,
    }));

    setCityOptions(options);


    if (autoSelectFirst && options.length > 0) {
      const currentCity = watch("city");
      const isCurrentCityInOptions = options.some(
        (opt) => opt.value === currentCity?.value
      );

      if (!isCurrentCityInOptions) {
        setValue("city", options[0]);
      }
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 ">
      <div className="col-span-2  w-full ">
        <FormField
          control={control}
          name="logo"
          errors={errors}
          renderField={(field) => (
            <div className="border border-gray-200 rounded-sm space-y-3 py-2 flex items-center justify-center">
              <div className="flex flex-col gap-3">
                <p className="text-gray-700 text-center">لوگو مرکز</p>
                <LogoUpload
                  value={field.value as string | null}
                  onChange={field.onChange}
                  disabled={disabled}
                  imageClassName="size-28"
                />
              </div>
            </div>
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="centerName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              required
              disabled={disabled}
              label="نام مرکز"
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="displayName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="نام خلاصه مرکز"
              required
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="accountType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="نوع حساب"
              required
              selectOption={accountTypeOptions}
              value={
                accountTypeOptions.find((o) => o.value === field.value) || null
              }
              onChange={(o) => field.onChange(o ? o.value : AccountType.Real)}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="centerType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="نوع مرکز"
              selectOption={centerTypesOptions}
              value={
                centerTypesOptions.find((o) => o.value === field.value) || null
              }
              onChange={(o) => field.onChange(o ? o.value : CenterTypes.Clinic)}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="centerDetailsType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteMultipleUI
              {...field}
              disabled={disabled}
              label="جزئیات مرکز"
              value={field.value ?? []}
              selectOption={centerDetailsTypesOptions}
              limitTags={6}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="departmentType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteMultipleUI
              {...field}
              disabled={disabled}
              label="جزئیات بخش های مرکز"
              selectOption={departmentTypesOptions}
              value={field.value ?? []}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="province"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="استان"
              selectOption={provinceOptions}
              onChange={(o) => {
                field.onChange(o);
                // loadCityOptions(o);
                loadCityOptions(o, true); // true = auto select first city
              }}
              onLoadMore={loadProvinceOptions}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="city"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="شهر"
              selectOption={cityOptions}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="phones"
          errors={errors}
          renderField={(field) => (
            <TagInputUI
              {...field}
              type="number"
              disabled={disabled}
              value={field.value ?? []}
              label="تلفن"
              placeholder="...0912"
              limitTags={4}
              maxLength={11}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="smsNumberNotification"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="شماره پیامک اطلاع رسانی"
              onChange={(v) => numberCheck(v, field.onChange)}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="address"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={disabled} label="آدرس" />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="nationalId"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="شناسه ملی"
              onChange={(v) => numberCheck(v, field.onChange)}
              placeholder="...1235"
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="registrationNumber"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="شناسه ثبت"
              onChange={(v) => numberCheck(v, field.onChange)}
              placeholder="...1235"
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="website"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="وبسایت"
              placeholder="https://www. ..."
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="softwareStatus"
          errors={errors}
          renderField={(field) => (
            <AutocompleteMultipleUI
              {...field}
              disabled={disabled}
              label="وضعیت نرم افزار"
              selectOption={softwareStatusOptions}
              value={field.value ?? []}
              limitTags={3}
              required
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="managementFollowUp"
          errors={errors}
          renderField={(field) => (
            <FormControlLabel
              disabled={disabled}
              label="نیاز به پیگیری مدیریت"
              control={
                <Checkbox
                  {...field}
                  size="small"
                  checked={field.value}
                  onChange={(_, c) => field.onChange(c)}
                />
              }
            />
          )}
        />
        <FormField
          control={control}
          name="status"
          errors={errors}
          renderField={(field) => (
            <FormControlLabel
              disabled={disabled}
              label={`وضعیت (${field.value ? "فعال" : "غیرفعال"})`}
              control={
                <Checkbox
                  {...field}
                  size="small"
                  checked={field.value}
                  onChange={(_, c) => field.onChange(c)}
                />
              }
            />
          )}
        />
      </div>

      <div className="space-y-1 flex items-center gap-2 sm:col-span-2">
        <p className="font-semibold">پیوست:</p>
        <FormField
          control={control}
          name="files"
          errors={errors}
          renderField={(field) => (
            <div className="flex flex-wrap items-center gap-2">
              {/* ✅ بررسی اضافه شد */}
              {field.value &&
                Array.isArray(field.value) &&
                field.value.map((file) => (
                  <div
                    key={file.id}
                    className="p-2 bg-gray-500 text-gray-100 text-xs rounded-sm flex flex-wrap items-center gap-2"
                  >
                    {file.file.startsWith("/") ? (
                      <a href={BASE_URL + file.file} target="_blank">
                        <PopoverCol
                          title={file.fileName}
                          className="w-fit"
                          maxLengthValue={30}
                        />
                      </a>
                    ) : (
                      <PopoverCol
                        title={file.fileName}
                        className="w-fit"
                        maxLengthValue={30}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!field.value || !Array.isArray(field.value)) return;
                        const newFiles = [...field.value].filter(
                          (f) => f.id !== file.id
                        );
                        if (newFiles.length === 0) return field.onChange(null);
                        field.onChange(newFiles);
                      }}
                      className="hover:text-rose-400 cursor-pointer"
                    >
                      <ICONS.Close className="size-4" />
                    </button>
                  </div>
                ))}
              <div>
                <input
                  type="file"
                  name="file-input"
                  id="file-input"
                  className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                  onChange={async (e) => {
                    const acceptedFile = e.target.files?.[0];
                    if (!acceptedFile) return;
                    // const base64 = (
                    //   (await fileHelper().toBase64(acceptedFile)) as string
                    // )
                    //   .replace("data:image/jpeg;base64,", "")
                    //   .replace("data:image/png;base64,", "")
                    //   .replace("data:application/pdf;base64,", "");
                    const result: any = {
                      fileName: acceptedFile.name,
                      fileExtension: acceptedFile.type,
                      file: acceptedFile,
                      path: acceptedFile.name,
                    };
                    // ✅ بررسی اضافه شد
                    const lastItem =
                      field.value && Array.isArray(field.value)
                        ? field.value.at(-1)
                        : undefined;
                    const fileArray =
                      field.value && Array.isArray(field.value)
                        ? [...field.value]
                        : [];
                    const newFile = {
                      id: lastItem ? lastItem.id + 1 : 1,
                      fileName: result.fileName,
                      file: result.file,
                      fileExtension: `.${(
                        result.file.split(".").pop() || "png"
                      ).toLocaleLowerCase()}`,
                    };
                    fileArray.push(newFile);
                    field.onChange(fileArray);
                  }}
                />
                <label
                  className="cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                  htmlFor="file-input"
                >
                  <span>انتخاب فایل</span>
                </label>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
};
