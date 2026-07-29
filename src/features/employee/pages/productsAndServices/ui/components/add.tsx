import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";
import { AddProductOrServiceSchema } from "../../schema";
import toast from "react-hot-toast";
import { addProductOrService } from "../../services";
import { useProductsAndServicesCtx } from "../context/hooks";

type IForm = z.infer<typeof AddProductOrServiceSchema>;

export default function Add({ onClose }: { onClose: () => void }) {
  const {
    handlers: { getProductsListAsync },
  } = useProductsAndServicesCtx();

  const {
    control,
    formState: { errors },
    handleSubmit,
    // reset,
  } = useForm<IForm>({
    defaultValues: {
      name: "",
      description: "",
      code: "",
      categoryId: undefined,
      type: undefined,
    },
    resolver: zodResolver(AddProductOrServiceSchema),
  });

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const res = await addProductOrService(
        {
          name: values.name,
          description: values.description,
          code: values.code,
          categoryId: values.categoryId,
          type: values.type,
        },
        signal,
      );

      return res?.message;
    },
    (message) => {
      if (message) toast.success(message);

      getProductsListAsync({});
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <DialogUI title="افزودن محصول یا خدمت" open={true} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          {/* title */}
          <div className="space-y-1!">
            <FormField
              control={control}
              name="name"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="نام"
                  required
                />
              )}
            />
          </div>

          {/* description */}
          <div className="space-y-1!">
            <FormField
              control={control}
              name="description"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="توضیحات"
                  required
                />
              )}
            />
          </div>

          {/* code */}
          <div className="space-y-1!">
            <FormField
              control={control}
              name="code"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="کد"
                  required
                />
              )}
            />
          </div>

          {/* categoryId */}
          <div className="space-y-1!">
            <FormField
              control={control}
              name="categoryId"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="دسته بندی"
                  required
                />
              )}
            />
          </div>

          {/* type */}
          <div className="space-y-1!">
            <FormField
              control={control}
              name="type"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="نوع"
                  required
                />
              )}
            />
          </div>
        </div>

        <div>
          <SubmitButtons onCancel={onClose} />
        </div>
      </form>
    </DialogUI>
  );
}
