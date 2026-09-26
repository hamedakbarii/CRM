import { useEffect, useState } from "react";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import {
  IProspectSmsCalculation,
  ISendSmsToProspectBody,
} from "../../services/types";

interface ISmsCoastProps {
  isShowSmsCoastModal: boolean;
  setIsShowSmsCoastModal: (value: boolean) => void;
  onFinalSubmit: () => void;
  formData: {
    customers?: { label: string; value: number }[];
    sendAll?: boolean;
    message?: string;
  };
  sendContact: boolean;
  calculateSms: (
    body: ISendSmsToProspectBody,
  ) => Promise<{ data?: IProspectSmsCalculation | null }>;
}

export default function SmsCoastModal({
  isShowSmsCoastModal,
  setIsShowSmsCoastModal,
  onFinalSubmit,
  formData,
  sendContact,
  calculateSms,
}: ISmsCoastProps) {
  const [smsData, setSmsData] = useState<IProspectSmsCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isShowSmsCoastModal) return;

    let isActive = true;

    calculateSms({
      prospectIds: formData.customers?.map((prospect) => prospect.value),
      sendAll: formData.sendAll || false,
      sendContact,
      message: formData.message || "",
    })
      .then((response) => {
        if (isActive) setSmsData(response.data ?? null);
      })
      .catch((error) => {
        console.error("ERROR_CALCULATING_PROSPECT_SMS", error);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [calculateSms, formData, isShowSmsCoastModal, sendContact]);

  const handleFinalSubmit = () => {
    setIsShowSmsCoastModal(false);
    setTimeout(onFinalSubmit, 100);
  };

  const handleClose = () => setIsShowSmsCoastModal(false);

  return (
    <DialogUI
      open={isShowSmsCoastModal}
      title="محاسبه پیامک"
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      showFullScreen={false}
    >
      <div className="p-2">
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
            <span className="mr-2">در حال محاسبه...</span>
          </div>
        ) : smsData ? (
          <div className="grid grid-cols-2">
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">تعداد صفحات:</p>
              <p className="text-lg font-bold">
                {toPersianDigits(smsData.totalPages)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">هزینه هر صفحه:</p>
              <p className="text-lg font-bold">
                {toPersianDigits(smsData.unitPageCost)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">موبایل معتبر:</p>
              <p className="text-lg font-semibold">
                {toPersianDigits(smsData.validMobileNumber)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">موبایل نامعتبر:</p>
              <p className="text-lg font-semibold">
                {toPersianDigits(smsData.invalidMobilesNumber)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">موبایل تکراری:</p>
              <p className="text-lg font-semibold">
                {toPersianDigits(smsData.duplicateMobilesNumber)}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <p className="text-xs text-gray-600">تعداد کل مخاطبین:</p>
              <p className="text-lg font-bold">
                {toPersianDigits(
                  smsData.validMobileNumber +
                    smsData.invalidMobilesNumber +
                    smsData.duplicateMobilesNumber,
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-600">هزینه کل:</p>
              <p className="text-lg font-bold">
                {toPersianDigits(smsData.totalCost)}
                <span className="text-sm font-normal mr-1">ریال</span>
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>مشکلی در محاسبه هزینه وجود دارد</p>
          </div>
        )}

        <div className="sticky bottom-0 bg-white flex items-center justify-center gap-2 py-3 mt-4 border-t">
          <SubmitButtons
            loading={isLoading}
            disabled={isLoading || !smsData}
            submitLabel="ارسال نهایی"
            cancelLabel="لغو"
            onCancel={handleClose}
            onSubmit={handleFinalSubmit}
          />
        </div>
      </div>
    </DialogUI>
  );
}
