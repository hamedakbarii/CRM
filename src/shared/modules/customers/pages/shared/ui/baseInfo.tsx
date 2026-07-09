import { z } from "zod";
import { useEffect, useState, useCallback, useRef } from "react";
import { useFormContext } from "react-hook-form";
import { Checkbox, FormControlLabel } from "@mui/material";

import { getProvinceSelectList } from "@/shared/services";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { TagInputUI } from "@/shared/ui/tagInputUI";
import { FormField } from "@/shared/ui/formField";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PopoverCol } from "@/shared/ui/popoverCol";

import {
  AccountType,
  AccountTypeLabel,
} from "@/shared/constants/enums/accountType";
import { AddCustomerSchema } from "../schema";
import { ICONS } from "@/shared/constants/icons";

import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IGetProvinceSelectListResponse } from "@/shared/services/models/getProvinceSelectList";
import { LogoUpload } from "../../[customerId]/components/LogoUpload";

interface BaseInfoProps {
  disabled?: boolean;
}

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

const accountTypeOptions = Object.entries(AccountType)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: AccountTypeLabel[v as AccountType],
    value: v as AccountType,
  }));

type IForm = z.infer<typeof AddCustomerSchema>;

interface IFileType {
  id: number;
  fileName: string;
  file: File | string;
  fileExtension: string;
}

interface IProvinceOption extends IAutoCompleteUIOptions<string, number> {
  cities?: Array<{ id: number; name: string }>;
}

export const BaseInfo = ({ disabled }: BaseInfoProps) => {
  const {
    control,
    formState: { errors },
    setValue,
    watch,
  } = useFormContext<IForm>();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [provinceOptions, setProvinceOptions] = useState<IProvinceOption[]>([]);
  const [cityOptions, setCityOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [provinces, setProvinces] =
    useState<IGetProvinceSelectListResponse | null>(null);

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

        if (!data) {
          setProvinces(null);
          return undefined;
        }

        const newOptions: IProvinceOption[] = data.list.map((item) => ({
          label: item.name,
          value: item.id,
          cities: item.cities,
        }));

        setProvinces(data);
        setProvinceOptions((prev) =>
          params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
        );

        return data;
      } catch (error) {
        console.error("Error loading provinces:", error);
        return undefined;
      }
    },
    [],
  );

  const loadCityOptions = useCallback(
    (
      province: IAutoCompleteUIOptions<string, number> | null,
      autoSelectFirst: boolean = true,
    ) => {
      // Always reset city first
      setValue("city", null);

      if (!province) {
        setCityOptions([]);
        return;
      }

      // Find province from provinceOptions (which includes cities)
      const targetProvince = provinceOptions.find(
        (p) => p.value === province.value,
      );

      if (!targetProvince || !targetProvince.cities) {
        setCityOptions([]);
        return;
      }

      const options = targetProvince.cities.map((c) => ({
        label: c.name,
        value: c.id,
      }));

      setCityOptions(options);

      // Check if current city exists in new options
      const currentCity = watch("city");
      const isCurrentCityValid =
        currentCity && options.some((opt) => opt.value === currentCity.value);

      if (isCurrentCityValid) {
        setValue("city", currentCity);
      } else if (autoSelectFirst && options.length > 0) {
        setValue("city", options[0] as IAutoCompleteUIOptions<string, number>);
      }
    },
    [provinceOptions, setValue, watch],
  );

  // Sync city options when province changes
  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === "province") {
        loadCityOptions(
          value.province as IAutoCompleteUIOptions<string, number> | null,
          false,
        );
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, loadCityOptions]);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>, field: any) => {
      const acceptedFile = event.target.files?.[0];
      if (!acceptedFile) return;

      const fileArray = Array.isArray(field.value) ? [...field.value] : [];
      const newFile: IFileType = {
        id: Date.now(),
        fileName: acceptedFile.name,
        file: acceptedFile,
        fileExtension: `.${(acceptedFile.name.split(".").pop() || "png").toLowerCase()}`,
      };

      fileArray.push(newFile);
      field.onChange(fileArray);

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [],
  );

  const handleRemoveFile = useCallback((fileId: number, field: any) => {
    if (!Array.isArray(field.value)) return;

    const newFiles = field.value.filter((f: IFileType) => f.id !== fileId);
    if (newFiles.length === 0) {
      field.onChange(null);
    } else {
      field.onChange(newFiles);
    }
  }, []);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
      <div className="col-span-2 w-full">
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
                loadCityOptions(o, true);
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
              {Array.isArray(field.value) &&
                field.value.map((file: IFileType) => (
                  <div
                    key={file.id}
                    className="p-2 bg-gray-500 text-gray-100 text-xs rounded-sm flex flex-wrap items-center gap-2"
                  >
                    {typeof file.file === "string" &&
                    file.file.startsWith("/") ? (
                      <a
                        href={BASE_URL + file.file}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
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
                      onClick={() => handleRemoveFile(file.id, field)}
                      className="hover:text-rose-400 cursor-pointer"
                      disabled={disabled}
                    >
                      <ICONS.Close className="size-4" />
                    </button>
                  </div>
                ))}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  name="file-input"
                  id="file-input"
                  className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                  onChange={(e) => handleFileChange(e, field)}
                  disabled={disabled}
                />
                <label
                  className={`cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300 ${
                    disabled ? "opacity-50 cursor-not-allowed" : ""
                  }`}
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

export default BaseInfo;
