import { useForm } from "react-hook-form";
import { useState, useEffect } from "react"; // useEffect اضافه شد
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
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { useTaskBoardsCtx } from "../context/hooks";
import {
  getProductsSelectList,
  getTaskLabelSelectList,
} from "@/shared/services";
import { AddTaskBoardSchema, MAX_CONTENT_LENGTH } from "../../schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";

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
    // setValue,
  } = useForm<IForm>({
    defaultValues: {
      name: taskBoard?.name ?? "",
      description: taskBoard?.description ?? "",
      products: taskBoard?.products?.map((p) => ({
        label: p.name,
        value: p.id,
      })),
      taskLabels: taskBoard?.taskLabels?.map((p) => ({
        label: p.name,
        value: p.id,
      })),
    },
    resolver: zodResolver(AddTaskBoardSchema),
  });

  const [productOptions, setProductOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [taskLabelOptions, setTaskLabelOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadProductOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getProductsSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;
    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
    }));
    setProductOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
  };

  // لود کردن لیست برچسب‌ها
  const loadTaskLabelOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getTaskLabelSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;
    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
    }));
    setTaskLabelOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
  };

  // اضافه شده: لود اولیه گزینه‌ها برای نمایش آیتم‌های انتخاب شده فعلی
  useEffect(() => {
    const loadInitialData = async () => {
      if (!taskBoard) return;

      // اگر محصولی انتخاب شده است، لیست محصولات را لود کن
      if (taskBoard.products && taskBoard.products.length > 0) {
        await loadProductOptions({
          PageNumber: 1,
          PageSize: 20, // تعداد کافی برای پوشش آیتم‌های فعلی
          searchedValue: "",
        });
      }

      // اگر برچسبی انتخاب شده است، لیست برچسب‌ها را لود کن
      if (taskBoard.taskLabels && taskBoard.taskLabels.length > 0) {
        await loadTaskLabelOptions({
          PageNumber: 1,
          PageSize: 20,
          searchedValue: "",
        });
      }
    };

    loadInitialData();
  }, [taskBoard]); // وابستگی به taskBoard

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!taskBoard) return null;

      // اصلاح شده: استخراج IDها برای ارسال به سرور
      const productIds = values.products?.map((p) => p.value);
      const taskLabelIds = values.taskLabels?.map((t) => t.value);

      const { message } = await editTaskBoard(
        {
          id: taskBoard.id,
          name: values.name,
          description: values.description,
          productIds: productIds,
          taskLabelIds: taskLabelIds,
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
      contentClassName="!pb-16 !pt-4"
      maxWidth="sm"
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
            name="products"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                disabled={isPending}
                fullWidth
                label="محصول"
                selectOption={productOptions}
                value={field.value ?? []}
                onLoadMore={loadProductOptions}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="taskLabels"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                disabled={isPending}
                fullWidth
                label="برچسب"
                selectOption={taskLabelOptions}
                value={field.value ?? []}
                onLoadMore={loadTaskLabelOptions}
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
                maxContextLength={MAX_CONTENT_LENGTH}
                required
              />
            )}
          />
        </div>
        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2">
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
