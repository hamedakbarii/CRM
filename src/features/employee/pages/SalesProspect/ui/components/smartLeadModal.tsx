import { useEffect, useMemo, useState } from "react";
import { CircularProgress } from "@mui/material";
import toast from "react-hot-toast";

import { DialogUI } from "@/shared/ui/dialogUI";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { getParsizTebProducts } from "@/shared/services";
import { IParsizTebProduct } from "@/shared/services/models/parsizTebProducts";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import { createSalesProspect, getSmartLeadPatients } from "../../services";
import { ISmartLeadPatient } from "../../services/types";
import { useSalesProspectCtx } from "../context/hooks";

const PATIENTS_PAGE_SIZE = 50;

const getFullName = (item: ISmartLeadPatient) =>
  item.fullName?.trim() ||
  [item.firstName, item.lastName].filter(Boolean).join(" ").trim();

const getCellPhone = (item: ISmartLeadPatient) =>
  item.cellPhoneNumber?.trim() || item.phoneNumber?.trim() || "";

const getPatientKey = (item: ISmartLeadPatient, index: number) =>
  String(item.patientId ?? item.id ?? index);

interface SmartLeadModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SmartLeadModal({ open, onClose }: SmartLeadModalProps) {
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const [products, setProducts] = useState<IParsizTebProduct[]>([]);
  const [parsizProductId, setParsizProductId] = useState<number | null>(null);
  const [items, setItems] = useState<ISmartLeadPatient[]>([]);

  const {
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const loadProducts = async () => {
      setIsLoadingProducts(true);
      try {
        const res = await getParsizTebProducts();
        const list = Array.isArray(res?.data) ? res.data : [];
        if (!cancelled) {
          setProducts(list);
          setParsizProductId((current) =>
            current && list.some((product) => product.id === current)
              ? current
              : (list[0]?.id ?? null),
          );
        }
      } catch (err) {
        console.error("SMART_LEAD_PRODUCTS_ERROR", err);
        if (!cancelled) toast.error("خطا در دریافت لیست مراکز پارسیز.");
      } finally {
        if (!cancelled) setIsLoadingProducts(false);
      }
    };
    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !parsizProductId) return;
    let cancelled = false;
    const loadItems = async () => {
      setIsLoading(true);
      setItems([]);
      try {
        const res = await getSmartLeadPatients(parsizProductId, {
          PageNumber: 1,
          PageSize: PATIENTS_PAGE_SIZE,
        });
        const data = (res as any)?.data ?? res;
        if (!cancelled) {
          if (Array.isArray(data)) {
            setItems(data);
          } else {
            setItems(Array.isArray(data?.list) ? data.list : []);
          }
        }
      } catch (err) {
        console.error("SMART_LEAD_GET_ERROR", err);
        // if (!cancelled) toast.error("خطا در دریافت سرنخ‌های هوشمند.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void loadItems();
    return () => {
      cancelled = true;
    };
  }, [open, parsizProductId]);

  const productOptions = useMemo<IAutoCompleteUIOptions<string, number>[]>(
    () =>
      products.map((product) => ({
        label: [product.centerName, product.centerType, product.serviceType]
          .filter(Boolean)
          .join(" - "),
        value: product.id,
      })),
    [products],
  );
  const selectedProduct =
    productOptions.find((option) => option.value === parsizProductId) ?? null;

  const handleAdd = async (item: ISmartLeadPatient, key: string) => {
    const fullName = getFullName(item);
    const cellPhoneNumber = getCellPhone(item);

    if (!fullName) {
      toast.error("نام بیمار برای ساخت سرنخ موجود نیست.");
      return;
    }
    if (!cellPhoneNumber) {
      toast.error("شماره همراه بیمار برای ساخت سرنخ موجود نیست.");
      return;
    }

    setAddingKey(key);
    try {
      await createSalesProspect({
        title: fullName,
        targetFullName: fullName,
        cellPhoneNumber,
        telephoneNumber: item.telephoneNumber,
        emailAddress: item.emailAddress ?? item.email,
        address: item.address,
        gender: item.gender,
        nationalCode: item.nationalCode,
        birthDate: item.birthDate,
        targetCompany: item.clinicName ?? item.centerName,
      });
      toast.success("سرنخ با موفقیت اضافه شد.");
      getSalesProspectList({ reset: true });
    } catch (err) {
      console.error("SMART_LEAD_ADD_ERROR", err);
      toast.error("خطا در افزودن سرنخ.");
    } finally {
      setAddingKey(null);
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
        <div className="mb-3">
          <AutocompleteUI
            label="مرکز پارسیز"
            loading={isLoadingProducts}
            disabled={isLoadingProducts || isLoading}
            selectOption={productOptions}
            value={selectedProduct}
            onChange={(option) => setParsizProductId(option?.value ?? null)}
            noOptionsText="مرکزی یافت نشد"
          />
        </div>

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
            {items.map((item, index) => {
              const key = getPatientKey(item, index);
              const fullName = getFullName(item) || "-";
              const cellPhoneNumber = getCellPhone(item);
              return (
                <button
                  key={key}
                  type="button"
                  disabled={addingKey === key}
                  onClick={() => handleAdd(item, key)}
                  className="w-full text-right rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50 transition disabled:opacity-60"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-gray-800 truncate">
                        {fullName}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {cellPhoneNumber || "-"}
                        {item.nationalCode
                          ? ` • کد ملی: ${item.nationalCode}`
                          : ""}
                        {item.lastReceptionDate
                          ? ` • آخرین پذیرش: ${ToShamsiDate(item.lastReceptionDate, "date-time")}`
                          : ""}
                      </div>
                    </div>
                    <div className="shrink-0 text-xs text-primary-600">
                      {addingKey === key ? "در حال افزودن..." : "افزودن"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </DialogUI>
  );
}
