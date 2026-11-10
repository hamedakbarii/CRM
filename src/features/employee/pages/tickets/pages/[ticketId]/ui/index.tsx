/* eslint-disable react-hooks/immutability */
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
import {
  convertTicketToTask,
  getTicket,
  getTicketMessage,
  sendTicketMessage,
} from "../../../services";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { IGetTicketResponse } from "../../../services/models/getTicket";
import { z } from "zod";
import { AnswerTicketSchema } from "../../../schema";
import { ITicketMessage } from "../../../services/models/getTicketMessage";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

type AnswerTicketFormData = z.infer<typeof AnswerTicketSchema>;

export default function AnswerTicketPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<IGetTicketResponse | null | undefined>(
    undefined,
  );
  const [isShowEditor, setIsShowEditor] = useState<boolean>(false);
  const [messages, setMessages] = useState<ITicketMessage[]>([]);

  const { userInfo } = useAppSelector((s) => s.user);

  // getTicket
  const { onSubmit: getTicketById } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getTicket(id, { signal });
      if (!data) return null;
      return data;
    },
    (data) => {
      setTicket(data);
    },
    (error) => console.log("ERROR_IN_GETTING_TICKET", error),
  );

  // getMessages
  const { onSubmit: fetchTicketMessages } = useAbortableCall(
    async (ticketId: number, { signal }) => {
      const { data } = await getTicketMessage({ ticketId }, { signal });
      return data;
    },
    (data: any) => {
      if (data) {
        setMessages(data.list.reverse());
      }
    },
    (error) => console.log("ERROR_IN_GETTING_MESSAGES", error),
  );

  // sendMessage
  const { onSubmit: submitMessage, isPending: isSubmittingMessage } =
    useAbortableCall(
      async (payload: { ticketId: number; message: string }, { signal }) => {
        const { data } = await sendTicketMessage(payload, { signal });
        return data;
      },
      () => {
        if (ticketId) {
          fetchTicketMessages(Number(ticketId));
        }
        setIsShowEditor(false);
        reset();
      },
      (error) => console.log("ERROR_IN_SENDING_MESSAGE", error),
    );

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<AnswerTicketFormData>({
    defaultValues: { content: "" },
    resolver: zodResolver(WriteTaskCommentSchema),
  });

  // Submit form
  const onSubmit = (data: AnswerTicketFormData) => {
    if (!ticketId) return;
    submitMessage({
      ticketId: Number(ticketId),
      message: data.content,
    });
  };

  useEffect(() => {
    if (ticketId) {
      getTicketById(Number(ticketId));
      fetchTicketMessages(Number(ticketId));
    }
  }, [ticketId]);

  const getImageSrc = (src: string) => {
    if (!src) return "";
    if (src.startsWith("data:image")) return src;
    return `data:image/jpeg;base64,${src}`;
  };

  const convertToTaskHandler = async () => {
    if (!ticketId) return;
    await convertTicketToTask({
      ticketId: Number(ticketId),
      taskboardId: 0,
      employeeId: userInfo?.employeeId,
    });
  };

  return (
    <TicketsProvider>
      <div className="w-full h-screen flex flex-col p-4 overflow-auto">
        <div className="w-full flex justify-between items-start">
          <span>محتوای تیکت</span>

          {ticket?.isConvertedToTask ? "" : ""}
          <ButtonUI
            variant="contained"
            className="bg-gray-700!"
            onClick={convertToTaskHandler}
          >
            تبدیل به تسک
          </ButtonUI>
        </div>

        {/* Ticket Content */}
        <div className="bg-gray-100 p-4 rounded-sm w-full mt-10 flex flex-col">
          <span className="text-center">{ticket?.title}</span>
          <div className="flex justify-start gap-2">
            <img
              src={getImageSrc(ticket?.customerPicture)}
              alt={ticket?.customerName}
              className="w-10 h-10 rounded-full"
            />

            <p>{ticket?.customerName}</p>
          </div>

          <div className="flex gap-6">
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

          <div className="flex items-center gap-2 p-2">
            <span className="text-gray-500">موضوع:</span>
            <div className="">{ticket?.description}</div>
          </div>

          <div
            className="cursor-pointer flex justify-end"
            onClick={() => setIsShowEditor(!isShowEditor)}
          >
            پاسخ
          </div>
        </div>

        {/* Messages List */}
        <div className="space-y-4 mb-4 mt-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`p-3 rounded ${
                message.isFromSupport
                  ? "bg-blue-100 ml-10"
                  : "bg-gray-100 mr-10"
              }`}
            >
              <div className="flex items-center gap-2">
                <img
                  src={getImageSrc(message.senderPicture ?? "")}
                  alt="تصویر فرستنده"
                  className="w-10 h-10"
                />
                <span className="text-gray-500 text-sm">نام فرستنده</span>
                <span className="text-sm text-gray-500">
                  {ToShamsiDate(message.sentAt)}
                </span>
              </div>

              <div className="p-2">
                <PopoverCol
                  title={message.message}
                  maxLengthValue={100}
                  dangerouslySetInnerHTML={{
                    __html: message.message,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Editor */}
        {isShowEditor && (
          <form onSubmit={handleSubmit(onSubmit)} className="w-full my-2">
            <div className="space-y-1">
              <FormField
                control={control}
                name="content"
                errors={errors}
                renderField={(field) => <RichTextEditor {...field} />}
              />
              <SubmitButtons
                loading={isSubmittingMessage}
                onCancel={() => {
                  setIsShowEditor(false);
                  reset();
                }}
              />
            </div>
          </form>
        )}
      </div>
    </TicketsProvider>
  );
}
