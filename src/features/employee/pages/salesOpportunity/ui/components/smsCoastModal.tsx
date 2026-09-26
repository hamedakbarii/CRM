import { useEffect, useState } from "react";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { calculateForOpportunity } from "../../services";
import { IOpportunitySmsCalculation } from "../../services/types";

interface ISmsCoastModalProps {
  opportunityIds: number[];
  message: string;
  sendContact: boolean;
  isSending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function SmsCoastModal({
  opportunityIds,
  message,
  sendContact,
  isSending,
  onClose,
  onConfirm,
}: ISmsCoastModalProps) {
  const [smsData, setSmsData] = useState<IOpportunitySmsCalculation | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const opportunityIdsKey = opportunityIds.join(",");

  useEffect(() => {
    let isActive = true;

    calculateForOpportunity({
      opportunityIds: opportunityIdsKey
        ? opportunityIdsKey.split(",").map(Number)
        : [],
      message,
      sendContact,
    })
      .then((response) => {
        if (isActive) setSmsData(response?.data ?? null);
      })
      .catch((error) => {
        console.error("ERROR_CALCULATING_OPPORTUNITY_SMS", error);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [message, opportunityIdsKey, sendContact]);

  return (
    <DialogUI
      open
      title="محاسبه پیامک"
      onClose={onClose}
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
          <div className="grid grid-cols-2 gap-y-3">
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
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-600">مخاطب کل:</p>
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
            loading={isSending}
            disabled={isLoading || !smsData || isSending}
            submitLabel="ارسال نهایی"
            cancelLabel="لغو"
            onCancel={onClose}
            onSubmit={onConfirm}
          />
        </div>
      </div>
    </DialogUI>
  );
}
