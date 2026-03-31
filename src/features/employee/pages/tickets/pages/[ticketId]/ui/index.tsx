import { useEffect, useState } from "react";
import { TicketsProvider } from "../../../ui/context";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import RichTextEditor from "@/shared/ui/richTextEditor/richTextEditor";
import { FormField } from "@/shared/ui/formField";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WriteTaskCommentSchema } from "@/shared/modules/tasks/pages/shared/schema";
import { useParams } from "react-router-dom";
// import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTicket } from "../../../services";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { IGetTicketResponse } from "../../../services/models/getTicket";

interface Ticket {
    id: number,
    title: string,
    description: string,
    ticketStatus: number,
    createdAt: string,
    lastResponseDate: string | Date,
    customerName: string
}
interface Ticket extends Omit<IGetTicketResponse, never> { }

export default function AnswerTicketPage() {
    const { ticketId } = useParams<{ ticketId: string }>();
    const [ticket] = useState<Ticket>()
    const [isShowEditor, setIsShowEditor] = useState<boolean>(false)




    // const {
    //     //  isPending: isGetTicketByIdLoading,
    //     onSubmit: getTicketById
    // } =
    //     useAbortableCall(
    //         async (id: number, { signal }) => {
    //             const { data } = await getTicket(id, { signal });
    //             if (!data) return null;

    //             return data;
    //         },
    //         (data) => {
    //             setTicket(data);
    //         },
    //         (error) => console.log("ERROR_IN_GETTING_TICKET", error)
    //     );

    const {
        control,
        formState: { errors },
        // handleSubmit,
        // reset,
        // clearErrors,
    } = useForm<any>({
        defaultValues: {},
        resolver: zodResolver(WriteTaskCommentSchema),
    });

    useEffect(() => {
        if (ticketId) {
            getTicket(Number(ticketId))
            // getTicketById(Number(ticketId))
        }
    }, [])

    useEffect(() => {
        console.log('--ticket:', ticket);
    }, [ticket])

    return (
        <TicketsProvider>
            <div className="w-full h-screen flex flex-col p-4">
                <div className="w-full flex justify-between items-start">
                    <span>محتوای تیکت</span>
                    {/* <span>1</span> */}
                </div>

                {/* Ticket Content */}
                <div className="group bg-gray-100 p-4 rounded-sm w-full mt-10 flex justify-between items-center">
                    <span>{ticket?.title}</span>
                    <div className="">
                        <div className="relative size-10 rounded-full overflow-hidden">
                            <img
                                src={
                                    // item.employee.picture
                                    //     ? BASE_URL + item.employee.picture
                                    //     : "/images/noProfile.png"
                                    "/images/noProfile.png"
                                }
                                alt={ticket?.customerName}
                            />
                        </div>
                        <p>
                            {ticket?.customerName}
                        </p>
                    </div>
                    <div>
                        <div className="flex gap-2">
                            <span>تاریخ ایجاد:</span>
                            <p className="text-gray-600">
                                {ticket?.createdAt
                                    ? ToShamsiDate(ticket.createdAt)
                                    : "اطلاعات موجود نیست"}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <span>تاریخ آخرین تغییر:</span>
                            <p className="text-gray-600">
                                {ticket?.lastResponseDate
                                    ? ToShamsiDate(ticket.lastResponseDate)
                                    : "اطلاعات موجود نیست"}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-1!">
                        {/* <PopoverCol
                                title={ticket?.description}
                                maxLengthValue={100}
                                dangerouslySetInnerHTML={{
                                    __html: ticket?.description,
                                }}
                            /> */}
                        {ticket?.description}
                    </div>

                    <div className="cursor-pointer" onClick={() => setIsShowEditor(!isShowEditor)}>پاسخ</div>
                </div>

                {/* Editor */}
                {isShowEditor &&
                    <form onSubmit={() => { }} className="w-full my-2">
                        <div className="space-y-1!">
                            <FormField
                                control={control}
                                name="content"
                                errors={errors}
                                renderField={(field) => (
                                    <RichTextEditor
                                        {...field}
                                    // disabled={disabled}
                                    // onFocus={() => setShowActionButton(true)}
                                    // onBlur={() => setShowActionButton(false)}
                                    />
                                )}
                            />
                        </div>
                        {isShowEditor && (
                            <div className="flex justify-center">
                                <SubmitButtons
                                // loading={disabled}
                                // disabled={disabled}
                                // onCancel={() => {
                                //     if (onCancel) onCancel();
                                //     handleReset();
                                //     setShowActionButton(false);
                                // }}
                                />
                            </div>
                        )}
                    </form>}

            </div>
        </TicketsProvider>
    )
}
