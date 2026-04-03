import { useEffect, useState } from "react";
import { TicketsProvider } from "../../../ui/context";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import RichTextEditor from "@/shared/ui/richTextEditor/richTextEditor";
import { FormField } from "@/shared/ui/formField";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WriteTaskCommentSchema } from "@/shared/modules/tasks/pages/shared/schema";
import { useParams } from "react-router-dom";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTicket } from "../../../services";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { IGetTicketResponse } from "../../../services/models/getTicket";
import { z } from "zod";
import { AnswerTicketSchema } from "../../../schema";

type AnswerTicketFormData = z.infer<typeof AnswerTicketSchema>;

export default function AnswerTicketPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<IGetTicketResponse | null | undefined>(
    undefined
  );
  const [isShowEditor, setIsShowEditor] = useState<boolean>(false);

  const {
    //  isPending: isGetTicketByIdLoading,
    onSubmit: getTicketById,
  } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getTicket(id, { signal });
      if (!data) return null;

      return data;
    },
    (data) => {
      setTicket(data);
    },
    (error) => console.log("ERROR_IN_GETTING_TICKET", error)
  );

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    // clearErrors,
  } = useForm<AnswerTicketFormData>({
    defaultValues: {},
    resolver: zodResolver(WriteTaskCommentSchema),
  });

  const onSubmit = (data: { content: string }) => {
    if (!ticketId) return;
    console.log("data==>", data);

    // submitResponse({
    //   ticketId: Number(ticketId),
    //   content: data.content,
    // });
  };

  useEffect(() => {
    if (ticketId) {
      getTicketById(Number(ticketId));
    }
  }, []);

  useEffect(() => {
    console.log("--ticket:", ticket);
  }, [ticket]);

  return (
    <TicketsProvider>
      <div className="w-full h-screen flex flex-col p-4">
        <div className="w-full flex justify-between items-start">
          <span>محتوای تیکت</span>
        </div>

        {/* Ticket Content */}
        <div className="bg-gray-100 p-4 rounded-sm w-full mt-10 flex flex-col">
          <span className="text-center">{ticket?.title}</span>

          <div className="flex justify-start gap-2">
            <img
              src={
                // item.employee.picture
                //     ? BASE_URL + item.employee.picture
                //     : "/images/noProfile.png"
                "/images/noProfile.png"
              }
              alt={ticket?.customerName}
            />
            <p>{ticket?.customerName}</p>
          </div>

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

          <div className="p-4">{ticket?.description}</div>

          <div
            className="cursor-pointer flex justify-end"
            onClick={() => setIsShowEditor(!isShowEditor)}
          >
            پاسخ
          </div>
        </div>

        {/* Editor */}
        {isShowEditor && (
          <form onSubmit={handleSubmit(onSubmit)} className="w-full my-2">
            <div className="space-y-1!">
              <FormField
                control={control}
                name="content"
                errors={errors}
                renderField={(field) => <RichTextEditor {...field} />}
              />

              <div className="flex justify-center">
                <SubmitButtons
                  //   onSubmit={handleSubmit(onSubmit)}
                  onCancel={() => {
                    setIsShowEditor(false);
                    reset();
                  }}
                />
              </div>
            </div>
          </form>
        )}
      </div>
    </TicketsProvider>
  );
}
