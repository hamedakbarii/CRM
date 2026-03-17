import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { editContract } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useContractsCtx } from "../context/hooks";

import { AddContractSchema, MAX_CONTENT_LENGTH } from "../../schema";

interface EditContractProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddContractSchema>;

export const EditContract = ({ onClose }: EditContractProps) => {
  const {
    states: { contract },
    handlers: { getContractsList },
  } = useContractsCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: contract?.name ?? "",
      description: contract?.description ?? "",
    },
    resolver: zodResolver(AddContractSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!contract) return null;

      const { message } = await editContract(
        {
          id: contract.id,
          name: values.name,
          description: values.description,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getContractsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_CONTRACT_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش قرارداد ${contract?.name}`}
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
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="عنوان"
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
                disabled={isPending}
                fullWidth
                label="توضیحات"
                multiline
                minRows={5}
                required
                maxContextLength={MAX_CONTENT_LENGTH}
              />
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
