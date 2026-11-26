import { useEffect, useState } from "react";
import { CircularProgress } from "@mui/material";
import toast from "react-hot-toast";

import { DialogUI } from "@/shared/ui/dialogUI";
// import { ButtonUI } from "@/shared/ui/buttonUI";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import { createSalesProspect, getSmartLeadPatients } from "../../services";
import { ISmartLeadPatient } from "../../services/types";
import { useSalesProspectCtx } from "../context/hooks";

// TODO: Replace with real parsizProductUniqueId source once API contract is finalized.
const PARSIZ_PRODUCT_UNIQUE_ID = "";

interface SmartLeadModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SmartLeadModal({ open, onClose }: SmartLeadModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [items, setItems] = useState<ISmartLeadPatient[]>([]);

  const {
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  useEffect(() => {
    if (!open || !PARSIZ_PRODUCT_UNIQUE_ID) return;
    let cancelled = false;
    const loadItems = async () => {
      setIsLoading(true);
      try {
        const res = await getSmartLeadPatients(PARSIZ_PRODUCT_UNIQUE_ID, {
          PageNumber: 1,
          PageSize: 50,
        });
        const data = (res as any)?.data ?? (res as any)?.value ?? res;
        if (!cancelled) {
          setItems(Array.isArray(data?.list) ? data.list : []);
        }
      } catch (err) {
        console.error("SMART_LEAD_GET_ERROR", err);
        if (!cancelled) toast.error("خطا در دریافت سرنخ‌های هوشمند.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void loadItems();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const handleAdd = async (item: ISmartLeadPatient) => {
    setAddingId(item.patientId);
    try {
      // TODO: Confirm exact mapping/endpoint for adding smart lead item to prospects.
      await createSalesProspect({
        targetFullName: item.fullName,
        cellPhoneNumber: item.cellPhoneNumber,
        title: item.fullName,
      });
      toast.success("سرنخ با موفقیت اضافه شد.");
      getSalesProspectList({ reset: true });
    } catch (err) {
      console.error("SMART_LEAD_ADD_ERROR", err);
      toast.error("خطا در افزودن سرنخ.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <DialogUI
      open={open}
      onClose={onClose}
      title="سرنخ هوشمند"
      maxWidth="md"
      fullWidth
    >
      <div className="min-h-[220px]">
        {/* {!PARSIZ_PRODUCT_UNIQUE_ID && (
          <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 px-3 py-2 text-sm">
            `parsizProductUniqueId` هنوز مشخص نشده است. بعد از تعیین منبع، آن را
            در `smartLeadModal.tsx` متصل کنید.
          </div>
        )} */}

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <CircularProgress size={28} />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center text-sm text-gray-500 py-10">
            موردی یافت نشد.
          </div>
        ) : (
          <div className="space-y-2 max-h-[60vh] overflow-auto">
            {items.map((item) => (
              <button
                key={item.patientId}
                type="button"
                disabled={addingId === item.patientId}
                onClick={() => handleAdd(item)}
                className="w-full text-right rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50 transition disabled:opacity-60"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-gray-800 truncate">
                      {item.fullName || "-"}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {item.cellPhoneNumber || "-"}
                      {item.lastReceptionDate
                        ? ` • آخرین پذیرش: ${ToShamsiDate(item.lastReceptionDate, "date-time")}`
                        : ""}
                    </div>
                  </div>
                  <div className="shrink-0 text-xs text-primary-600">
                    {addingId === item.patientId
                      ? "در حال افزودن..."
                      : "افزودن"}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* <div className="flex justify-end mt-4">
          <ButtonUI variant="outlined" onClick={onClose}>
            بستن
          </ButtonUI>
        </div> */}
      </div>
    </DialogUI>
  );
}
