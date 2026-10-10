import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useForm } from "react-hook-form";
import {
  createAccountingParty,
  getBaseTypesSelectList,
  getCitiesSelectList,
  getSubTypesSelectList,
} from "../../services";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { useState } from "react";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { Switch } from "@mui/material";

export default function AddAccountingPartyModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [baseTypeOptions, setBaseTypeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const [subTypeOptions, setSubTypeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const [citiesOptions, setCitiesOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      baseType: 0,
      subType: 0,
      nationalCode: "",
      website: "",
      economicCode: "",
      firstName: "",
      lastName: "",
      isActive: true,
      isBlackList: false,
      isSupplier: true,
      isIntermediary: false,
      isCustomer: true,
      intermediaryCommission: 0,
      firstPeriodBalance: 0,
      firstPeriodBalanceType: 0,
      customerDiscount: 0,
      birthDate: "",
      marriageDate: "",
      passportNumber: "",
      name: "",
      registrationNumber: "",
      accountingObjectName: "",
      creatorId: "",

      // --- آدرس ---
      addressTitle: "",
      addressCityId: 0,
      address: "",
      addressPostalCode: "",
      addressBranchCode: "",
      addressIsMain: true,

      // --- تلفن ---
      phoneTitle: "",
      phoneNumber: "",
      phoneIsMain: true,
    },
  });

  const loadBaseTypeSelectList = async (
    params?: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const res = await getBaseTypesSelectList({ signal });
    setBaseTypeOptions(
      res?.data?.map((item) => ({ label: item.title, value: item.id })) || [],
    );
    return res;
  };

  const loadSubTypeSelectList = async (
    params?: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const res = await getSubTypesSelectList({ signal });
    setSubTypeOptions(
      res?.data?.map((item) => ({ label: item.title, value: item.id })) || [],
    );
    return res;
  };

  const loadCitiesSelectList = async (
    params?: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const res = await getCitiesSelectList({ signal });
    setCitiesOptions(
      res?.data?.map((item) => ({ label: item.name, value: item.id })) || [],
    );
    return res;
  };

  const { isPending, onSubmit } = useAbortableCall(async (values: any) => {
    const payload = {
      baseType: values?.baseType?.value,
      subType: values?.subType?.value,
      nationalCode: values?.nationalCode,
      isActive: values?.isActive,
      isBlackList: values?.isBlackList,
      website: values?.website,
      economicCode: values?.economicCode,
      isSupplier: values?.isSupplier,
      isIntermediary: values?.isIntermediary,
      intermediaryCommission: Number(values?.intermediaryCommission) || 0,
      firstPeriodBalance: Number(values?.firstPeriodBalance) || 0,
      firstPeriodBalanceType: Number(values?.firstPeriodBalanceType) || 0,
      isCustomer: values?.isCustomer,
      customerDiscount: Number(values?.customerDiscount) || 0,
      firstName: values?.firstName,
      lastName: values?.lastName,
      birthDate: values?.birthDate || null,
      marriageDate: values?.marriageDate || null,
      passportNumber: values?.passportNumber,
      name: values?.name,
      registrationNumber: values?.registrationNumber,
      addresses: [
        {
          title: values?.addressTitle,
          cityId: values?.addressCityId?.value,
          address: values?.address,
          postalCode: values?.addressPostalCode,
          branchCode: values?.addressBranchCode,
          isMain: values?.addressIsMain,
        },
      ],
      phoneNumbers: [
        {
          title: values?.phoneTitle,
          phoneNumber: values?.phoneNumber,
          isMain: values?.phoneIsMain,
        },
      ],
      creatorId: values?.creatorId,
      accountingObjectName: values?.accountingObjectName,
    };
    await createAccountingParty(payload);
    onClose();
  });

  return (
    <DialogUI title="افزودن طرف حساب" onClose={onClose} open maxWidth="md">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-3 gap-3 overflow-y-auto pt-2"
      >
        {/* ================= نوع ================= */}
        <div>
          <FormField
            control={control}
            errors={errors}
            name="baseType"
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={baseTypeOptions}
                onLoadMore={loadBaseTypeSelectList}
                label="نوع"
                required
              />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="subType"
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={subTypeOptions}
                onLoadMore={loadSubTypeSelectList}
                label="نوع فرعی"
                required
              />
            )}
          />
        </div>

        {/* ================= اطلاعات هویتی ================= */}

        <div>
          <FormField
            control={control}
            errors={errors}
            name="firstName"
            renderField={(field) => (
              <TextFieldUI label="نام" {...field} required />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="lastName"
            renderField={(field) => (
              <TextFieldUI label="نام خانوادگی" {...field} required />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="accountingObjectName"
            renderField={(field) => (
              <TextFieldUI label="عنوان تفصیلی" {...field} required />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="nationalCode"
            renderField={(field) => (
              <TextFieldUI label="کد ملی" {...field} required />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="passportNumber"
            renderField={(field) => (
              <TextFieldUI label="شماره گذرنامه" {...field} />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="economicCode"
            renderField={(field) => (
              <TextFieldUI label="کد اقتصادی" {...field} />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="registrationNumber"
            renderField={(field) => (
              <TextFieldUI label="شماره ثبت" {...field} />
            )}
          />
        </div>

        <div className="col-span-3">
          <FormField
            control={control}
            errors={errors}
            name="website"
            renderField={(field) => <TextFieldUI label="وب سایت" {...field} />}
          />
        </div>

        <div className="col-span-3 mt-2 border-t border-t-gray-200 pt-2">
          <h3 className="mb-2 text-sm text-gray-500">آدرس و تلفن</h3>
        </div>

        <div className="col-span-3 flex gap-2">
          <FormField
            control={control}
            errors={errors}
            name="addressTitle"
            renderField={(field) => (
              <TextFieldUI label="عنوان آدرس" {...field} required />
            )}
          />
          <FormField
            control={control}
            errors={errors}
            name="address"
            renderField={(field) => <TextFieldUI label="آدرس" {...field} />}
          />
        </div>

        <div className="col-span-3 flex gap-2">
          <FormField
            control={control}
            errors={errors}
            name="phoneTitle"
            renderField={(field) => (
              <TextFieldUI label="عنوان شماره تلفن" required {...field} />
            )}
          />
          <FormField
            control={control}
            errors={errors}
            name="phoneNumber"
            renderField={(field) => (
              <TextFieldUI label="شماره تلفن" required {...field} />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="addressCityId"
            renderField={(field) => (
              <AutocompleteUI
                label="شهر"
                type="number"
                selectOption={citiesOptions}
                onLoadMore={loadCitiesSelectList}
                required
                {...field}
              />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="addressPostalCode"
            renderField={(field) => <TextFieldUI label="کدپستی" {...field} />}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="addressBranchCode"
            renderField={(field) => <TextFieldUI label="کد شعبه" {...field} />}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="isActive"
            renderField={(field) => (
              <div className="flex items-center gap-2">
                <span className="text-sm">فعال</span>
                <Switch
                  checked={!!field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  onBlur={field.onBlur}
                  name={field.name}
                />
              </div>
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="isBlackList"
            renderField={(field) => (
              <div className="flex items-center gap-2">
                <span className="text-sm">لیست سیاه</span>
                <Switch
                  checked={!!field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  onBlur={field.onBlur}
                  name={field.name}
                />
              </div>
            )}
          />
        </div>

        <div className="col-span-3 flex justify-end gap-2 mt-4">
          <SubmitButtons loading={isPending} onCancel={onClose} />
        </div>
      </form>
    </DialogUI>
  );
}
