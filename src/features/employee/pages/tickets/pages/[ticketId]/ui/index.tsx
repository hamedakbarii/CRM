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

  const [isShowEditor, setIsShowEditor] = useState(false);
  const [messages, setMessages] = useState<ITicketMessage[]>([]);
  const [isConverting, setIsConverting] = useState(false);

  const { userInfo } = useAppSelector((s) => s.user);

  // Get ticket
  const { onSubmit: getTicketById } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getTicket(id, { signal });
      return data ?? null;
    },
    (data) => {
      setTicket(data);
    },
    (error) => console.log("ERROR_IN_GETTING_TICKET", error),
  );

  // Get messages
  const { onSubmit: fetchTicketMessages } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getTicketMessage({ ticketId: id }, { signal });
      return data;
    },
    (data: any) => {
      if (data) {
        setMessages([...data.list].reverse());
      }
    },
    (error) => console.log("ERROR_IN_GETTING_MESSAGES", error),
  );

  // Send message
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

  // Image helper
  const getImageSrc = (src?: string | null) => {
    if (!src) return "";

    if (
      src.startsWith("data:image") ||
      src.startsWith("http://") ||
      src.startsWith("https://")
    ) {
      return src;
    }

    return `data:image/jpeg;base64,${src}`;
  };

  // Convert ticket to task
  const convertToTaskHandler = async () => {
    if (!ticketId || ticket?.isConvertedToTask || isConverting) return;

    try {
      setIsConverting(true);

      await convertTicketToTask({
        ticketId: Number(ticketId),
        taskboardId: 0,
        employeeId: userInfo?.employeeId,
      });

      setTicket((prev) => (prev ? { ...prev, isConvertedToTask: true } : prev));
    } catch (error) {
      console.error("ERROR_IN_CONVERTING_TICKET", error);
    } finally {
      setIsConverting(false);
    }
  };

  const isLoading = ticket === undefined;

  return (
    <TicketsProvider>
      <div
        dir="rtl"
        className="min-h-screen w-full bg-slate-50 p-3 sm:p-5 lg:p-8"
      >
        <div className="mx-auto flex w-full flex-col gap-6">
          {/* Page Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                  <path d="M8 10h8M8 14h5" />
                </svg>
              </div>

              <div>
                <h1 className="text-lg font-bold text-slate-800 sm:text-xl">
                  جزئیات تیکت
                </h1>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  مشاهده درخواست و مدیریت گفتگو با مشتری
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500">
                شماره تیکت: {ticketId ?? "-"}
              </span>

              <ButtonUI
                variant="contained"
                className="!bg-gray-700 !px-4 !py-2 hover:!bg-gray-600"
                onClick={convertToTaskHandler}
                disabled={isConverting || !ticket || ticket.isConvertedToTask}
              >
                {ticket?.isConvertedToTask
                  ? "تبدیل شده به تسک"
                  : isConverting
                    ? "در حال تبدیل..."
                    : "تبدیل به تسک"}
              </ButtonUI>
            </div>
          </div>

          {/* Ticket Information */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Ticket Title */}
            <div className="border-b border-slate-100 p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-400">
                  اطلاعات درخواست
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    ticket?.isConvertedToTask
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-blue-50 text-blue-600"
                  }`}
                >
                  {ticket?.isConvertedToTask
                    ? "تبدیل شده به تسک"
                    : "تیکت پشتیبانی"}
                </span>
              </div>

              {isLoading ? (
                <div className="h-7 w-1/2 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <h2 className="text-lg font-bold leading-relaxed text-slate-800 sm:text-xl">
                  {ticket?.title || "بدون عنوان"}
                </h2>
              )}
            </div>

            {/* Customer Information */}
            <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-6">
              {/* Customer */}
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
                  {ticket?.customerPicture ? (
                    <img
                      src={getImageSrc(ticket.customerPicture)}
                      alt={ticket.customerName || "مشتری"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="25"
                      height="25"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className="text-slate-400"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                    </svg>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="mb-1 text-xs text-slate-400">
                    ثبت‌کننده درخواست
                  </p>
                  <p className="truncate font-bold text-slate-700">
                    {ticket?.customerName || "نامشخص"}
                  </p>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="mb-2 flex items-center gap-2 text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M16 3v4M8 3v4M3 11h18" />
                    </svg>
                    <span className="text-xs">تاریخ ایجاد</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    {ticket?.createdAt ? ToShamsiDate(ticket.createdAt) : "-"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="mb-2 flex items-center gap-2 text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    <span className="text-xs">آخرین تغییر</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    {ticket?.lastResponseDate
                      ? ToShamsiDate(ticket.lastResponseDate)
                      : "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="border-t border-slate-100 p-4 sm:p-6">
              <div className="mb-3 flex items-center gap-2">
                <div className="h-5 w-1 rounded-full bg-primary-dark" />
                <h3 className="text-sm font-bold text-slate-700">
                  شرح درخواست
                </h3>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 text-sm leading-8 text-slate-600">
                {ticket?.description || "توضیحاتی ثبت نشده است."}
              </div>
            </div>

            {/* Reply Button */}
            <div className="flex justify-end border-t border-slate-100 p-4 sm:px-6">
              <ButtonUI
                type="button"
                variant="contained"
                onClick={() => setIsShowEditor((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl !bg-gray-700 px-5 py-2.5 text-sm font-semibold text-white transition"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
                {isShowEditor ? "بستن پاسخ" : "ارسال پاسخ"}
              </ButtonUI>
            </div>
          </div>

          {/* Messages Section */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            {/* Messages Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                  </svg>
                </div>

                <div>
                  <h3 className="font-bold text-slate-800">تاریخچه گفتگو</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    مکالمات ثبت‌شده برای این تیکت
                  </p>
                </div>
              </div>

              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">
                {messages.length} پیام
              </span>
            </div>

            {/* Messages List */}
            <div className="flex flex-col gap-5">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="30"
                      height="30"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                    </svg>
                  </div>

                  <p className="font-semibold text-slate-600">
                    هنوز پیامی ثبت نشده است
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    اولین پاسخ را برای این تیکت ارسال کنید.
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex w-full ${
                      message.isFromSupport ? "justify-start" : "justify-end"
                    }`}
                  >
                    <div
                      className={`w-full max-w-[90%] rounded-2xl border p-4 sm:max-w-[75%] ${
                        message.isFromSupport
                          ? "rounded-tr-sm border-blue-100 bg-blue-50/80"
                          : "rounded-tl-sm border-slate-200 bg-slate-50"
                      }`}
                    >
                      {/* Message Header */}
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white">
                          {message.senderPicture ? (
                            <img
                              src={getImageSrc(message.senderPicture)}
                              alt="تصویر فرستنده"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="19"
                              height="19"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              className="text-slate-400"
                            >
                              <circle cx="12" cy="8" r="4" />
                              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                            </svg>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col gap-0.5">
                          <span className="text-sm font-bold text-slate-700">
                            {message.isFromSupport ? "پشتیبانی" : "مشتری"}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {ToShamsiDate(message.sentAt)}
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            message.isFromSupport
                              ? "bg-blue-100 text-blue-600"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {message.isFromSupport
                            ? "پاسخ پشتیبانی"
                            : "پیام مشتری"}
                        </span>
                      </div>

                      {/* Message Body */}
                      <div className="border-t border-black/5 pt-3 text-sm leading-8 text-slate-700">
                        <PopoverCol
                          title={message.message}
                          maxLengthValue={100}
                          dangerouslySetInnerHTML={{
                            __html: message.message,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Reply Editor */}
          {isShowEditor && (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 bg-indigo-50/50 p-4 sm:p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </div>

                <div>
                  <h3 className="font-bold text-slate-800">پاسخ به تیکت</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    پیام خود را برای مشتری ارسال کنید.
                  </p>
                </div>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                <div className="rounded-xl border border-slate-200 p-2 transition focus-within:border-indigo-300">
                  <FormField
                    control={control}
                    name="content"
                    errors={errors}
                    renderField={(field) => <RichTextEditor {...field} />}
                  />
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    لطفاً قبل از ارسال، متن پاسخ را بررسی کنید.
                  </p>

                  <div className="flex justify-end">
                    <SubmitButtons
                      loading={isSubmittingMessage}
                      onCancel={() => {
                        setIsShowEditor(false);
                        reset();
                      }}
                    />
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Footer */}
          <div className="pb-4 text-center text-xs text-slate-400">
            سامانه مدیریت تیکت و پشتیبانی
          </div>
        </div>
      </div>
    </TicketsProvider>
  );
}
