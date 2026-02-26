import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { editProduct } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { CurrencyTextFieldUI } from "@/shared/ui/currencyTextField";

import { useProductsCtx } from "../context/hooks";

import { AddProductSchema, MAX_CONTENT_LENGTH } from "../../schema";

interface EditProductProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddProductSchema>;

export const EditProduct = ({ onClose }: EditProductProps) => {
  const {
    states: { selectedProduct },
    handlers: { getProductsList },
  } = useProductsCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: selectedProduct?.name ?? "",
      description: selectedProduct?.description ?? "",
      code: selectedProduct?.code ?? "",
      price: selectedProduct?.price ?? 0,
    },
    resolver: zodResolver(AddProductSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!selectedProduct) return null;

      const { message } = await editProduct(
        {
          id: selectedProduct.id,
          name: values.name,
          description: values.description,
          code: values.code,
          price: values.price,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getProductsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_PRODUCT_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش محصول ${selectedProduct?.name}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="عنوان" />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="code"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="کد" />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <CurrencyTextFieldUI
                {...field}
                disabled={isPending}
                label="مبلغ"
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
              <div className="relative">
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="توضیحات"
                  multiline
                  minRows={5}
                  value={field.value || ""}
                  onChange={(v) => {
                    if (v.length <= MAX_CONTENT_LENGTH)
                      return field.onChange(v);

                    return field.onChange(v.slice(0, MAX_CONTENT_LENGTH));
                  }}
                />
                <p className="absolute -bottom-2 left-1.5 cursor-default bg-white shadow-sm px-2 py-1 border border-gray-300 rounded-sm text-xs">
                  {`${MAX_CONTENT_LENGTH.toLocaleString("fa-IR")} / ${(
                    field.value || ""
                  ).length.toLocaleString("fa-IR")}`}
                </p>
              </div>
            )}
          />
        </div>

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};
