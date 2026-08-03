import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useForm } from "react-hook-form";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { CreateProductCategory } from "../../services";
import toast from "@/shared/ui/toast";
import z from "zod";
import { AddProductCategorySchema } from "../../schema";
import { DialogUI } from "@/shared/ui/dialogUI";

type IForm = z.infer<typeof AddProductCategorySchema>;

export default function AddModal({ onClose }: { onClose: () => void }) {
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<IForm>();

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const response = await CreateProductCategory(
        {
          name: values.name,
          code: values.code,
          description: values.description,
        },
        signal,
      );

      console.log("response", response);

      // نمایش پیام موفقیت
      if (response?.data?.data?.[0]) {
        toast.success(response.data.data[0]);
      } else if (response?.data?.message) {
        toast.success(response.data.message);
      } else {
        toast.success("دسته بندی با موفقیت ایجاد شد");
      }

      onClose(); // بستن مودال
      return response;
    },
    undefined,
    (error) => {
      console.error("ERROR_IN_CREATING_CATEGORY", error);
      toast.error("خطا در ایجاد دسته بندی");
    },
  );

  return (
    <DialogUI open onClose={onClose} title="افزودن دسته بندی">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-2">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="نام"
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="code"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="کد"
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                multiline
                minRows={4}
                disabled={isPending}
                label="توضیحات"
                required
              />
            )}
          />
        </div>
        <SubmitButtons onCancel={onClose} />
      </form>
    </DialogUI>
  );
}
