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
  getTicket,
  getTicketMessage,
  sendTicketMessage,
} from "../../../services";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { IGetTicketResponse } from "../../../services/models/getTicket";
import { z } from "zod";
import { AnswerTicketSchema } from "../../../schema";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ITicketMessage } from "../../../services/models/getTicketMessage";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";

type AnswerTicketFormData = z.infer<typeof AnswerTicketSchema>;

export default function AnswerTicketPage() {
  const { id: ticketId } = useParams<{ id: string }>();

  const [ticket, setTicket] = useState<IGetTicketResponse | null | undefined>(
    undefined,
  );
  const [isShowEditor, setIsShowEditor] = useState(false);
  const [messages, setMessages] = useState<ITicketMessage[]>([]);

  const { onSubmit: getTicketById } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getTicket(id, { signal });
      return data ?? null;
    },
    setTicket,
    (error) => console.log("ERROR_IN_GETTING_TICKET", error),
  );

  const { onSubmit: fetchTicketMessages } = useAbortableCall(
    async (ticketId: number, { signal }) => {
      const { data } = await getTicketMessage({ ticketId }, { signal });
      return data;
    },
    (data: any) => {
      if (data) setMessages([...data.list].reverse());
    },
    (error) => console.log("ERROR_IN_GETTING_MESSAGES", error),
  );

  const { onSubmit: submitMessage, isPending: isSubmittingMessage } =
    useAbortableCall(
      async (payload: { ticketId: number; message: string }, { signal }) => {
        const { data } = await sendTicketMessage(payload, { signal });
        return data;
      },
      () => {
        if (ticketId) fetchTicketMessages(Number(ticketId));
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

  const onSubmit = (data: AnswerTicketFormData) => {
    if (!ticketId) return;

    submitMessage({
      ticketId: Number(ticketId),
      message: data.content,
    });
  };

  useEffect(() => {
    if (!ticketId) return;

    getTicketById(Number(ticketId));
    fetchTicketMessages(Number(ticketId));
  }, [ticketId]);

  return (
    <TicketsProvider>
      <div dir="rtl" className="w-full bg-slate-50 p-4 md:p-8 overflow-y-auto">
        <div className="w-full space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-800">محتوای تیکت</h1>
              <p className="mt-1 text-sm text-slate-500">
                مشاهده جزئیات و گفتگوهای مربوط به تیکت
              </p>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              تیکت #{ticketId}
            </div>
          </div>

          {/* Ticket Information */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 md:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-xs font-medium text-slate-400">
                    عنوان تیکت
                  </span>

                  <h2 className="mt-2 text-lg font-bold text-slate-800">
                    {ticket?.title || "در حال دریافت اطلاعات..."}
                  </h2>
                </div>

                <div className="shrink-0 rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                  </svg>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 21a7 7 0 0 1 14 0" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">ثبت کننده تیکت</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {ticket?.customerName || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M16 3v4M8 3v4M3 11h18" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">تاریخ ایجاد</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {ticket?.createdAt ? ToShamsiDate(ticket.createdAt) : "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-5">
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  موضوع و توضیحات
                </p>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-8 text-slate-600">
                  {ticket?.description || "توضیحاتی ثبت نشده است."}
                </div>
              </div>
            </div>

            {/* Answer Button */}
            <div className="flex items-center justify-between gap-3 bg-white p-4 md:px-6">
              <p className="text-sm text-slate-500">
                برای ادامه گفتگو می‌توانید پاسخ خود را ثبت کنید.
              </p>

              <button
                type="button"
                onClick={() => setIsShowEditor(!isShowEditor)}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <span>+</span>
                {isShowEditor ? "بستن پاسخ" : "ارسال پاسخ"}
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800">گفتگوها</h3>
                <p className="mt-1 text-xs text-slate-400">
                  تاریخچه پیام‌های ثبت شده در این تیکت
                </p>
              </div>

              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                {messages.length} پیام
              </span>
            </div>

            <div className="space-y-5">
              {messages.length > 0 ? (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.isFromSupport ? "justify-start" : "justify-end"
                    }`}
                  >
                    <div
                      className={`flex max-w-[90%] gap-3 md:max-w-[80%] ${
                        message.isFromSupport ? "flex-row" : "flex-row-reverse"
                      }`}
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                        <img
                          src={getImageSrc(message.senderPicture ?? "")}
                          alt="تصویر فرستنده"
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <div
                          className={`rounded-2xl p-4 ${
                            message.isFromSupport
                              ? "rounded-tr-sm bg-blue-50 text-slate-700"
                              : "rounded-tl-sm bg-slate-100 text-slate-700"
                          }`}
                        >
                          <div className="mb-3 flex flex-wrap items-center gap-3">
                            <span className="text-xs font-bold text-slate-700">
                              {message.isFromSupport ? "پشتیبانی" : "مشتری"}
                            </span>

                            <span className="text-[11px] text-slate-400">
                              {ToShamsiDate(message.sentAt)}
                            </span>
                          </div>

                          <div className="text-sm leading-8 break-words">
                            <PopoverCol
                              title={message.senderPicture}
                              maxLengthValue={100}
                              dangerouslySetInnerHTML={{
                                __html: message.message,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="30"
                      height="30"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                    </svg>
                  </div>

                  <p className="font-semibold text-slate-700">
                    هنوز پیامی ثبت نشده است
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    اولین پاسخ را برای این تیکت ارسال کنید.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Reply Editor */}
          {isShowEditor && (
            <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 bg-blue-50/50 p-5">
                <h3 className="font-bold text-slate-800">ارسال پاسخ جدید</h3>
                <p className="mt-1 text-xs text-slate-500">
                  متن پاسخ خود را وارد کنید.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-5">
                <FormField
                  control={control}
                  name="content"
                  errors={errors}
                  renderField={(field) => <RichTextEditor {...field} />}
                />

                <div className="flex justify-end border-t border-slate-100 pt-4">
                  <SubmitButtons
                    loading={isSubmittingMessage}
                    onCancel={() => {
                      setIsShowEditor(false);
                      reset();
                    }}
                  />
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </TicketsProvider>
  );
}
