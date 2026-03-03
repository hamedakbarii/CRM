import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { editTaskBoard } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useTaskBoardsCtx } from "../context/hooks";

import { AddTaskBoardSchema, MAX_CONTENT_LENGTH } from "../../schema";

interface EditTaskBoardProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddTaskBoardSchema>;

export const EditTaskBoard = ({ onClose }: EditTaskBoardProps) => {
  const {
    states: { taskBoard },
    handlers: { getTaskBoardsList },
  } = useTaskBoardsCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: taskBoard?.name ?? "",
      description: taskBoard?.description ?? "",
    },
    resolver: zodResolver(AddTaskBoardSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!taskBoard) return null;

      const { message } = await editTaskBoard(
        {
          id: taskBoard.id,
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

      getTaskBoardsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_TASKBOARD_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش بورد ${taskBoard?.name}`}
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
