import { z } from "zod";
import { useState } from "react";
import { useFormContext } from "react-hook-form";

import { getProvinceSelectList } from "@/shared/services";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { TagInputUI } from "@/shared/ui/tagInputUI";
import { FileUploadUI } from "@/shared/ui/fileUploadUI";
import { FormField } from "@/shared/ui/formField";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import {
  AccountType,
  AccountTypeLabel,
} from "@/shared/constants/enums/accountType";
import { AddCustomerSchema } from "../../schema";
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
import {
  PictureTypes,
  PictureTypesLabel,
} from "@/shared/constants/enums/pictureTypes";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IGetProvinceSelectListResponse } from "@/shared/services/models/getProvinceSelectList";

interface BaseInfoProps {
  disabled?: boolean;
}

const pictureTypesOptions = Object.entries(PictureTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: PictureTypesLabel[v as PictureTypes],
    value: v as PictureTypes,
  }));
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

  const loadCityOptions = (
    province: IAutoCompleteUIOptions<string, number> | null
  ) => {
    if (!province || !provinces) {
      setValue("city", null);
      return setCityOptions([]);
    }

    const targetProvince = provinces.list.find((p) => p.id === province.value);
    if (!targetProvince) return [];

    const options = targetProvince.cities.map((c) => ({
      label: c.name,
      value: c.id,
    }));

    setCityOptions(options);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="!space-y-1 w-full">
        <FormField
          control={control}
          name="picture"
          errors={errors}
          renderField={(field) => (
            <div className="border border-gray-200 rounded-sm space-y-3">
              <p className="text-gray-700 text-center mt-1 mb-2">تصویر مرکز</p>
              <FileUploadUI
                disabled={disabled}
                value={field.value?.file || null}
                onChange={(file) => field.onChange({ ...field.value, file })}
                className="size-36 min-h-fit rounded-full"
                imageClassName="size-[150px]"
                fileWrapperClassName="mx-auto w-fit"
                inputLabel={<ICONS.Image />}
              />
              <AutocompleteUI
                label="نوع تصویر"
                selectOption={pictureTypesOptions}
                value={
                  pictureTypesOptions.find(
                    (o) => o.value === field.value?.type
                  ) || null
                }
                onChange={(o) =>
                  field.onChange({
                    ...field.value,
                    type: o ? o.value : PictureTypes.None,
                  })
                }
              />
            </div>
          )}
        />
      </div>
      <div className="!space-y-1 w-full">
        <FormField
          control={control}
          name="logo"
          errors={errors}
          renderField={(field) => (
            <div className="border border-gray-200 rounded-sm space-y-3">
              <p className="text-gray-700 text-center mt-1 mb-2">لوگو مرکز</p>
              <FileUploadUI
                disabled={disabled}
                value={field.value?.file || null}
                onChange={(file) => field.onChange({ ...field.value, file })}
                className="size-36 min-h-fit rounded-full"
                imageClassName="size-[150px]"
                fileWrapperClassName="mx-auto w-fit"
                inputLabel={<ICONS.Image />}
              />
              <AutocompleteUI
                label="نوع تصویر"
                selectOption={pictureTypesOptions}
                value={
                  pictureTypesOptions.find(
                    (o) => o.value === field.value?.type
                  ) || null
                }
                onChange={(o) =>
                  field.onChange({
                    ...field.value,
                    type: o ? o.value : PictureTypes.None,
                  })
                }
              />
            </div>
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="userName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={disabled} label="نام کاربری" />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="name"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={disabled} label="نام" />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="centerName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={disabled} label="نام مرکز" />
          )}
        />
      </div>
      <div className="!space-y-1">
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
      <div className="!space-y-1">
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
              limitTags={3}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="departmentType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="جزئیات بخش های مرکز"
              selectOption={departmentTypesOptions}
              value={
                departmentTypesOptions.find((o) => o.value === field.value) ||
                null
              }
              onChange={(o) => field.onChange(o ? o.value : null)}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="accountType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="نوع حساب"
              selectOption={accountTypeOptions}
              value={
                accountTypeOptions.find((o) => o.value === field.value) || null
              }
              onChange={(o) => field.onChange(o ? o.value : AccountType.None)}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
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
                loadCityOptions(o);
              }}
              onLoadMore={loadProvinceOptions}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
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
      <div className="!space-y-1">
        <FormField
          control={control}
          name="address"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={disabled} label="آدرس" />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="phones"
          errors={errors}
          renderField={(field) => (
            <TagInputUI
              {...field}
              disabled={disabled}
              value={field.value ?? []}
              label="تلفن"
              placeholder="...0912"
              limitTags={2}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="guideName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={disabled} label="نام راهبر" />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="guidePhone"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="تلفن راهبر"
              onChange={(v) => numberCheck(v, field.onChange)}
              placeholder="...0912"
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="sofwareStatus"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="وضعیت نرم افزار"
              selectOption={softwareStatusOptions}
              value={
                softwareStatusOptions.find((o) => o.value === field.value) ||
                null
              }
              onChange={(o) => field.onChange(o ? o.value : null)}
            />
          )}
        />
      </div>
    </div>
  );
};
