import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { useForm } from "react-hook-form";
import { getAccountById, updateAccount } from "../../services";
import toast from "react-hot-toast";
import { useAccountCtx } from "../context/hooks";
import { useEffect, useState } from "react";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

interface IEditProps {
  onClose: () => void;
  selectedAccount: any;
  setSelectedAccount: any;
}

export default function EditModal({ onClose, selectedAccount }: IEditProps) {
  const {
    handlers: { getAllAccountsAsync },
  } = useAccountCtx();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { userInfo } = useAppSelector((s) => s.user);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<any>({
    defaultValues: {
      title: "",
      phoneNumber: "",
      cellPhoneNumber: "",
      economicCode: "",
      description: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await getAccountById(selectedAccount.id);
        console.log("--res:", response?.data);

        if (response?.data) {
          // ✅ تنظیم مقادیر فرم با داده‌های دریافتی
          reset({
            title: response.data.title || "",
            phoneNumber: response.data.phoneNumber || "",
            cellPhoneNumber: response.data.cellPhoneNumber || "",
            economicCode: response.data.economicCode || "",
            description: response.data.description || "",
          });
        }
      } catch (err) {
        console.log("Error fetching account:", err);
        toast.error("خطا در دریافت اطلاعات حساب");
      } finally {
        setIsLoading(false);
      }
    };

    if (selectedAccount?.id) {
      fetchData();
    }
  }, [selectedAccount?.id, reset]);

  const { isPending, onSubmit } = useAbortableCall(
    async (values: any) => {
      const { data } = await updateAccount(selectedAccount?.id, {
        title: values.title,
        phoneNumber: values.phoneNumber,
        cellPhoneNumber: values.cellPhoneNumber,
        economicCode: values.economicCode,
        description: values.description,
        employeeId: userInfo?.employeeId,
      });

      return data;
    },
    (data) => {
      if (data && typeof data === "string") toast.success(data);
      else if (data && (data as any)) toast.success(data as any);
      getAllAccountsAsync();
      onClose();
    },
    (error) => {
      console.error("ERROR_IN_EDITING_ACCOUNT", error);
      toast.error("خطا در ویرایش حساب");
    },
  );

  if (isLoading) {
    return (
      <DialogUI open title="ویرایش حساب" onClose={onClose}>
        <div className="flex justify-center items-center py-8">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">در حال بارگذاری...</span>
          </div>
        </div>
      </DialogUI>
    );
  }

  return (
    <DialogUI open title="ویرایش حساب" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          {/* title */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="title"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="عنوان"
                  required
                />
              )}
            />
          </div>

          {/* phoneNumber */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="phoneNumber"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="تلفن"
                  required
                />
              )}
            />
          </div>

          {/* cellPhoneNumber */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="cellPhoneNumber"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="تلفن همراه"
                />
              )}
            />
          </div>

          {/* economicCode */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="economicCode"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="کد اکونومی"
                />
              )}
            />
          </div>

          {/* description */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="description"
              errors={errors}
              renderField={(field) => (
                <TextAreaUI
                  {...field}
                  disabled={isPending}
                  label="توضیحات"
                  multiline
                  minRows={3}
                />
              )}
            />
          </div>
        </div>

        <SubmitButtons
          onCancel={onClose}
          submitLabel="ویرایش"
          loading={isPending}
        />
      </form>
    </DialogUI>
  );
}
