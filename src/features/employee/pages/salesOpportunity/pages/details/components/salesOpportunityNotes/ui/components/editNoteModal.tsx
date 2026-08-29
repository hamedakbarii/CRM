import { ICONS } from "@/shared/constants/icons";
// import { ILoadMoreParams } from "@/shared/constants/types";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import fileHelper from "@/shared/lib/helper/fileHelper";
// import { getEmployeeSelectList } from "@/shared/services";
import {
  // AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSalesOpportunityNotesCtx } from "../context/hooks";
import { MAX_CONTENT_LENGTH } from "@/shared/modules/customerActivities/schema";
import { getOpportunityNoteById, updateOpportunityNote } from "../../services";

type IForm = {
  employee?: IAutoCompleteUIOptions<string, number>;
  content: string;
  files: Array<{
    id: number;
    file?: string;
    fileName: string;
    fileExtension?: string;
  }>;
};

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export default function EditNoteM({
  salesOpportunityId,
}: {
  salesOpportunityId: number;
}) {
  const {
    states: { selectedNote },
    actions: { setEdit },
    handlers: { getOpportunityNotesList },
  } = useSalesOpportunityNotesCtx();

  const [isLoading, setIsLoading] = useState(true);

  // const [employeeOptions, setEmployeeOptions] = useState<
  //   IAutoCompleteUIOptions<string, number>[]
  // >([]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: { content: "", files: [] },
  });

  const noteId = selectedNote?.salesOpportunityNoteId ?? selectedNote?.id;

  const { fields, append, remove } = useFieldArray<IForm>({
    control,
    name: "files",
  });

  useEffect(() => {
    if (!noteId || !salesOpportunityId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    getOpportunityNoteById(noteId)
      .then((response) => {
        if (!isMounted) return;
        const note = response?.data ?? response;
        reset({
          employee: note?.employeeId
            ? { label: note.employeeFullName, value: note.employeeId }
            : undefined,
          content: note?.content ?? note?.message ?? "",
          files:
            note?.files?.map((file: any, index: number) => ({
              id: file.id ?? index,
              file: file.file,
              fileName: file.fileName ?? "پیوست",
              fileExtension: file.fileExtension,
            })) ?? [],
        });
      })
      .catch(() => {
        if (isMounted) toast.error("دریافت اطلاعات یادداشت با خطا مواجه شد");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [noteId, reset, salesOpportunityId]);

  // const loadEmployeeOptions = async (
  //   params: ILoadMoreParams,
  //   signal?: AbortSignal,
  // ) => {
  //   const { data } = await getEmployeeSelectList(
  //     {
  //       Q: params.searchedValue,
  //       PageNumber: params.PageNumber,
  //       PageSize: params.PageSize,
  //     },
  //     { signal },
  //   );
  //   if (!data) return;
  //   const newOptions = data.list.map((d) => ({
  //     label: d.employeeName,
  //     value: d.employeeId,
  //   }));
  //   setEmployeeOptions((prev) =>
  //     params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
  //   );
  //   return data;
  // };

  const handleClose = () => {
    reset();
    setEdit(false);
    setIsLoading(true);
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!noteId || !salesOpportunityId || !values.employee) return;

      const response = await updateOpportunityNote(
        noteId,
        {
          employeeId: values.employee.value,
          content: values.content,
          files: values.files?.map(({ file, fileExtension, fileName }) => ({
            file,
            fileExtension,
            fileName,
          })),
        },
        { signal },
      );

      return response?.message;
    },
    (message) => {
      toast.success(message || "یادداشت با موفقیت ویرایش شد");
      getOpportunityNotesList(salesOpportunityId);
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <DialogUI
      open
      title="ویرایش یادداشت"
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {/* <div className="space-y-1!">
          <FormField
            control={control}
            name="employee"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending || isLoading}
                label="کارمند"
                selectOption={employeeOptions}
                onLoadMore={loadEmployeeOptions}
              />
            )}
          />
        </div> */}
        <div className="space-y-1 flex items-center gap-2 sm:col-span-2">
          <p className="font-semibold">پیوست:</p>
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={() => (
              <div className="flex flex-wrap items-center gap-2">
                {fields.map((file, index) => (
                  <div
                    key={file.id}
                    className="p-2 bg-gray-500 text-gray-100 text-xs rounded-sm flex flex-wrap items-center gap-2"
                  >
                    {file.file?.startsWith("/") ? (
                      <a href={BASE_URL + file.file} target="_blank">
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
                      onClick={() => {
                        remove(index);
                      }}
                      className="hover:text-rose-400 cursor-pointer"
                    >
                      <ICONS.Close className="size-4" />
                    </button>
                  </div>
                ))}
                <div>
                  <input
                    type="file"
                    name="file-input"
                    id="file-input"
                    className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                    onChange={async (e) => {
                      const acceptedFile = e.target.files?.[0];
                      if (!acceptedFile) return;

                      const base64 = (
                        (await fileHelper().toBase64(acceptedFile)) as string
                      )
                        .replace("data:image/jpeg;base64,", "")
                        .replace("data:image/png;base64,", "")
                        .replace("data:application/pdf;base64,", "");

                      const result: any = {
                        name: acceptedFile.name,
                        type: acceptedFile.type,
                        base64,
                        path: acceptedFile.name,
                      };

                      append({
                        id: Date.now(),
                        fileName: result.name,
                        file: result.base64,
                        fileExtension: `.${(
                          result.path.split(".").pop() || "png"
                        ).toLowerCase()}`,
                      });

                      e.target.value = "";
                    }}
                  />
                  <label
                    className="cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                    htmlFor="file-input"
                  >
                    <span>انتخاب فایل</span>
                  </label>
                </div>
              </div>
            )}
          />
        </div>
        <div className="space-y-1! sm:col-span-2">
          <FormField
            control={control}
            name="content"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending || isLoading}
                fullWidth
                label="متن"
                multiline
                minRows={8}
                maxContextLength={MAX_CONTENT_LENGTH}
                required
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
}
