import { useState } from "react";
import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AddTicketSchema, MAX_DESCRIPTION_LENGTH } from "../../../schema";
import { useTicketsCtx } from "../../../ui/context/hooks";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { createTicket } from "../../../services";
import { getSupportContractSelectList } from "@/shared/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import toast from "@/shared/ui/toast";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { AutocompleteUI, IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { ICONS } from "@/shared/constants/icons";
import { ICustomFile, ILoadMoreParams } from "@/shared/constants/types";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import fileHelper from "@/shared/lib/helper/fileHelper";

type IForm = z.infer<typeof AddTicketSchema>;

// interface AddTicketFormProps {
//     handleClose: () => void;
// }

export default function AddTicketForm() {
    const { userInfo } = useAppSelector((s) => s.user);
    const {
        handlers: { getTicketsList },
    } = useTicketsCtx();

    const [supportContractOptions, setSupportContractOptions] = useState<IAutoCompleteUIOptions<string, number>[]>([]);

    const {
        control,
        formState: { errors },
        handleSubmit,
    } = useForm<IForm>({
        defaultValues: {
            title: "",
            description: "",
            contractSupport: { label: "", value: 0 },
            files: [],
        },
        resolver: zodResolver(AddTicketSchema),
    });

    const loadSupportContractOptions = async (
        params: ILoadMoreParams,
        signal?: AbortSignal
    ) => {
        if (!userInfo?.customerId) return;

        const { data } = await getSupportContractSelectList(
            {
                CustomerId: userInfo.customerId,
                Q: params.searchedValue,
                PageNumber: params.PageNumber,
                PageSize: params.PageSize,
            },
            { signal }
        );

        if (!data) return;

        const newOptions = data.list.map((d) => ({
            label: d.contractName,
            value: d.contractSupportId,
        }));

        setSupportContractOptions((prev) =>
            params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
        );

        return data;
    };

    const { isPending, onSubmit } = useAbortableCall(
        async (values: IForm, { signal }) => {
            const files = (values.files || []).map((file) => ({
                picture: file.base64,
                pictureExtension: `.${file.path.split(".").pop()?.toLowerCase() || "png"}`,
                type: FolderFileTypes.Ticket,
            }));

            const { message } = await createTicket(
                {
                    title: values.title,
                    description: values.description,
                    contractSupportId: values.contractSupport.value,
                    file: files,
                },
                { signal }
            );

            return message;
        },
        (message) => {
            if (message) toast.success(message);
            getTicketsList({});
            // handleClose();
        },
        (error) => console.error("ERROR_IN_ADDING_TICKET_FORM", error)
    );

    const handleFileChange = async (
        event: React.ChangeEvent<HTMLInputElement>,
        onChange: (files: ICustomFile[]) => void,
        currentFiles: ICustomFile[] | undefined
    ) => {
        const acceptedFile = event.target.files?.[0];
        if (!acceptedFile) return;

        const base64 = await fileHelper().toBase64(acceptedFile);
        const cleanBase64 = (base64 as string)
            .replace("data:image/jpeg;base64,", "")
            .replace("data:image/png;base64,", "")
            .replace("data:application/pdf;base64,", "");

        const newFile: ICustomFile = {
            id: currentFiles ? currentFiles.length + 1 : 1,
            fileName: acceptedFile.name,
            file: cleanBase64,
            base64: cleanBase64,
            path: acceptedFile.name,
            type: acceptedFile.type,
        };

        onChange(currentFiles ? [...currentFiles, newFile] : [newFile]);
        event.target.value = "";
    };

    const handleRemoveFile = (
        fileId: number,
        currentFiles: ICustomFile[] | undefined,
        onChange: (files: ICustomFile[] | null) => void
    ) => {
        if (!currentFiles) return;

        const newFiles = currentFiles.filter((f: any) => f.id !== fileId);
        onChange(newFiles.length > 0 ? newFiles : null);
    };

    return (
        <div className="p-4">
            <h2>تیکت جدید</h2>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4 mt-10"
            >
                {/* Title Field */}
                <div className="space-y-1">
                    <FormField
                        control={control}
                        name="title"
                        errors={errors}
                        renderField={(field) => (
                            <TextFieldUI
                                {...field}
                                disabled={isPending}
                                fullWidth
                                label="عنوان"
                            />
                        )}
                    />
                </div>

                {/* Contract Support Field */}
                <div className="space-y-1">
                    <FormField
                        control={control}
                        name="contractSupport"
                        errors={errors}
                        renderField={(field) => (
                            <AutocompleteUI
                                {...field}
                                disabled={isPending}
                                label="قرارداد پشتیبانی"
                                selectOption={supportContractOptions}
                                onLoadMore={loadSupportContractOptions}
                            />
                        )}
                    />
                </div>

                {/* Description Field */}
                <div className="space-y-1 sm:col-span-2">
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
                                    onChange={(value) => {
                                        if (value.length <= MAX_DESCRIPTION_LENGTH) {
                                            field.onChange(value);
                                        }
                                    }}
                                />
                                <p className="absolute -bottom-5 left-1 cursor-default bg-white px-1 text-xs text-gray-500">
                                    {`${(field.value || "").length.toLocaleString("fa-IR")} / ${MAX_DESCRIPTION_LENGTH.toLocaleString("fa-IR")}`}
                                </p>
                            </div>
                        )}
                    />
                </div>

                {/* Files Section */}
                <div className="space-y-1 flex gap-2 items-center">
                    <p className="font-semibold text-gray-700">پیوست:</p>
                    {/* {field.value && field.value.length > 0 && (
                        <span className="px-2.5 py-1 text-xs font-bold bg-indigo-100 text-indigo-700 rounded-full">
                            {field.value.length} فایل انتخاب شده
                        </span>
                    )} */}
                    <FormField
                        control={control}
                        name="files"
                        errors={errors}
                        renderField={(field: any) => (
                            <div className="flex flex-col gap-3">
                                {/* File List */}
                                {field.value && field.value.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {field.value.map((file: any) => (
                                            <div
                                                key={file.id}
                                                className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-gray-100 text-xs rounded-md"
                                            >
                                                <PopoverCol
                                                    title={file.fileName || file.name}
                                                    className="w-fit"
                                                    maxLengthValue={30}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveFile(
                                                            file.id,
                                                            field.value,
                                                            field.onChange
                                                        )
                                                    }
                                                    className="text-gray-300 hover:text-red-400 transition-colors"
                                                >
                                                    <ICONS.Close className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* File Input */}
                                <div>
                                    <input
                                        type="file"
                                        id="file-input"
                                        className="hidden"
                                        onChange={(e) =>
                                            handleFileChange(e, field.onChange, field.value)
                                        }
                                        disabled={isPending}
                                    />
                                    {/* {field.value.length > 0 &&
                                        <span> {field.value.length}</span>
                                    } */}
                                    <label
                                        htmlFor="file-input"
                                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-50 bg-gray-600 rounded-md cursor-pointer hover:bg-gray-700 transition-colors"
                                    >
                                        <ICONS.File className="w-4 h-4" />
                                        <span>انتخاب فایل</span>
                                    </label>
                                </div>
                            </div>
                        )}
                    />
                </div>

                {/* Submit Button */}
                <div className="flex justify-center items-end absolute bottom-5 left-1/2 -translate-x-1/2">
                    <ButtonUI
                        type="submit"
                        disabled={isPending}
                        className="!text-base !px-8 !py-2 !bg-gray-700"
                    >
                        {isPending ? "در حال ثبت..." : "ثبت"}
                    </ButtonUI>
                </div>
            </form >
        </div >
    );
}