import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getSalesProspectById, updateSalesProspect } from "../../services";
import SalesProspectActivities from "./components/salesProspectActivities";
import SalesProspectNotes from "./components/salesProspectNotes";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { FormField } from "@/shared/ui/formField";
import { useForm } from "react-hook-form";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Checkbox, FormControlLabel } from "@mui/material";
import z from "zod";
import { AddSalesProspectSchema } from "../../schema";

type IFormValues = z.input<typeof AddSalesProspectSchema>;
type IFormOutput = z.infer<typeof AddSalesProspectSchema>;

export default function SalesProspectDetails() {
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const params = useParams();
  const id = params.salesProspectId;

  const buildDefaultValues = (source: any): IFormValues => ({
    title: source?.title ?? "",
    targetFullName: source?.targetFullName ?? "",
    targetCompany: source?.targetCompany ?? "",
    cellPhoneNumber: source?.cellPhoneNumber ?? "",
    telephoneNumber: source?.telephoneNumber ?? "",
    emailAddress: source?.emailAddress ?? "",
    address: source?.address ?? "",
    post: source?.post ?? "",
    webAddress: source?.webAddress ?? "",
    marketerName: source?.marketerName ?? "",
    currentSoftwareName: source?.currentSoftwareName ?? "",
    productId: source?.product?.id ?? undefined,
    source: source?.source?.id ?? undefined,
    salesProspectsStatus: source?.salesProspectsStatus?.id ?? undefined,
    employeeId: source?.employee?.employeeId ?? undefined,
    numberOfPersonnel: source?.numberOfPersonnel ?? undefined,
    rank: source?.rank?.key ?? undefined,
    hasAnySoftwareYet: source?.hasAnySoftwareYet ?? false,
  });

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IFormValues, any, IFormOutput>({
    defaultValues: buildDefaultValues(data),
    resolver: zodResolver(AddSalesProspectSchema),
  });

  const getById = async () => {
    setIsLoading(true);
    try {
      const response = await getSalesProspectById(id);
      setData(response?.data);
    } catch (error) {
      console.error("ERROR_IN_FETCHING_SALES_PROSPECT", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    getById();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data) {
      reset(buildDefaultValues(data));
    }
  }, [data, reset]);

  const onSubmit = async (values: IFormOutput) => {
    try {
      const response = await updateSalesProspect(id, {
        title: values.title,
        targetFullName: values.targetFullName,
        targetCompany: values.targetCompany,
        cellPhoneNumber: values.cellPhoneNumber,
        telephoneNumber: values.telephoneNumber,
        emailAddress: values.emailAddress,
        address: values.address,
        post: values.post,
        webAddress: values.webAddress,
        marketerName: values.marketerName,
        currentSoftwareName: values.currentSoftwareName,
        productId: values.productId,
        source: values.source,
        salesProspectsStatus: values.salesProspectsStatus,
        employeeId: values.employeeId,
        numberOfPersonnel: values.numberOfPersonnel,
        rank: values.rank,
        hasAnySoftwareYet: values.hasAnySoftwareYet,
      });

      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success("تغییرات با موفقیت ثبت شد");
      }
    } catch (error) {
      console.error("ERROR_IN_UPDATING_SALES_PROSPECT", error);
      toast.error("ثبت تغییرات با خطا مواجه شد");
    }
  };

  if (isLoading) {
    return (
      <div>
        <p>loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-2 h-full overflow-auto">
      <div className="flex gap-2">
        <p>اطلاعات سرنخ</p>
        <span>({data?.targetFullName})</span>
      </div>

      <form
        className="border border-gray-300 rounded-md grid grid-cols-3 gap-x-10 gap-2 p-2 justify-center"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">عنوان:</p>
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام کامل هدف:</p>
          <FormField
            control={control}
            name="targetFullName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام شرکت هدف:</p>
          <FormField
            control={control}
            name="targetCompany"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">شماره تلفن همراه:</p>
          <FormField
            control={control}
            name="cellPhoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">شماره تلفن ثابت:</p>
          <FormField
            control={control}
            name="telephoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">آدرس ایمیل:</p>
          <FormField
            control={control}
            name="emailAddress"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="email" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">آدرس:</p>
          <FormField
            control={control}
            name="address"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">پست:</p>
          <FormField
            control={control}
            name="post"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">آدرس وبسایت:</p>
          <FormField
            control={control}
            name="webAddress"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام بازاریاب:</p>
          <FormField
            control={control}
            name="marketerName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام نرم افزار فعلی:</p>
          <FormField
            control={control}
            name="currentSoftwareName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">تعداد پرسنل:</p>
          <FormField
            control={control}
            name="numberOfPersonnel"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="number" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">محصول:</p>
          <FormField
            control={control}
            name="productId"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="number" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">منبع:</p>
          <FormField
            control={control}
            name="source"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="number" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">وضعیت سرنخ:</p>
          <FormField
            control={control}
            name="salesProspectsStatus"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="number" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام کارمند:</p>
          <FormField
            control={control}
            name="employeeId"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="number" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">رتبه:</p>
          <FormField
            control={control}
            name="rank"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="number" />
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm">آیا نرم‌افزار فعلی دارد؟</p>
          <FormField
            control={control}
            name="hasAnySoftwareYet"
            errors={errors}
            renderField={(field) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={Boolean(field.value)} />}
                label=""
              />
            )}
          />
        </div>

        <div className="flex justify-center items-center w-full col-span-3">
          <SubmitButtons isShowCancelBtn={false} submitLabel="ویرایش" />
        </div>
      </form>

      <div className="flex flex-col gap-10 my-10">
        <SalesProspectActivities title="فعالیت های سرنخ" data={data} />
        <SalesProspectNotes title="یادداشت های سرنخ" data={data} />
      </div>
    </div>
  );
}
