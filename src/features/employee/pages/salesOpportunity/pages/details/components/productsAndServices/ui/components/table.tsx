/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable react-hooks/set-state-in-effect */
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { ICONS } from "@/shared/constants/icons";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { Checkbox } from "@mui/material";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useForm } from "react-hook-form";
import {
  createTemporaryProformaInvoice,
  getTemporaryProformaInvoice,
  updateTemporaryProformaInvoice,
} from "../../services";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { TooltipUI } from "@/shared/ui/tooltipUI";

const toEnglishDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

const toNumericValue = (value: string) =>
  toEnglishDigits(value).replace(/[^\d]/g, "");

const formatAmount = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") return "";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "";
  return toPersianDigits(amount.toLocaleString("en-US"));
};

export default function Table({
  data,
  onSaved,
  onQuantityChange,
  onSalePriceChange,
  onDiscountChange,
  onTaxChange,
  onRemove,
  onServerItemsLoaded,
}: {
  data: any[];
  onSaved?: (products: any[]) => void;
  onQuantityChange: (id: string | number, quantity: number) => void;
  onSalePriceChange: (id: string | number, salePrice: number) => void;
  onDiscountChange: (id: string | number, discount: number) => void;
  onTaxChange: (id: string | number, taxEnabled: boolean) => void;
  onRemove: (id: string | number) => void;
  onServerItemsLoaded?: (items: any[]) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [tempProformaInvoiceId, setTempProformaInvoiceId] = useState<
    number | null
  >(null);

  const params = useParams();
  const opportunityId = params.id;

  const { handleSubmit } = useForm();

  const calculateTotalPrice = (row: any) => {
    const basePrice =
      (Number(row.salePrice) || 0) * (Number(row.quantity) || 0);
    const afterDiscount = Math.max(0, basePrice - (Number(row.discount) || 0));
    const tax = row.taxEnabled
      ? (afterDiscount * (Number(row.valueAddedPercent) || 0)) / 100
      : 0;
    return afterDiscount + tax;
  };

  const grandTotal = data.reduce(
    (sum, row) => sum + calculateTotalPrice(row),
    0,
  );

  useEffect(() => {
    if (!opportunityId) return;

    (async () => {
      try {
        const response = await getTemporaryProformaInvoice(+opportunityId);
        const serverData = response?.data ?? response;

        setTempProformaInvoiceId(
          Number(serverData?.id ?? serverData?.temporaryProformaInvoiceId) ||
            null,
        );

        const mappedItems =
          serverData?.items?.map((item: any) => ({
            ...item,
            materialId: item.stuffId,
            materialName: item.stuffName,
            materialGroupName: item.stuffCategoryName,
            mainUnitTypeName: item.stuffUnitType,
            quantity: item.count,
            salePrice: item.amount,
            discount: item.discountPercent,
            taxEnabled: item.haveTax,
            totalPrice: item.totalAmount,
          })) ?? [];

        onServerItemsLoaded?.(mappedItems);
      } catch (err) {
        console.log(err);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opportunityId]);

  const onSubmit = async () => {
    setIsLoading(true);
    try {
      const payload: any = {
        opportunityId: Number(opportunityId),
        items: data.map((row) => ({
          id: row.id ?? 0,
          stuffCategoryId: row.stuffCategoryId ?? row.materialGroupId ?? 0,
          stuffCategoryName:
            row.stuffCategoryName ?? row.materialGroupName ?? "",
          stuffId: row.stuffId ?? row.materialId ?? row.id,
          stuffName: row.stuffName ?? row.materialName ?? "",
          stuffUnitType: row.stuffUnitType ?? row.mainUnitTypeName ?? "",
          count: Number(row.quantity) || 0,
          amount: Number(row.salePrice) || 0,
          discountPercent: Number(row.discount) || 0,
          discount: Number(row.discount) || 0,
          valueAddedPercent: Number(row.valueAddedPercent) || 0,
          haveTax: Boolean(row.taxEnabled),
          totalAmount: calculateTotalPrice(row),
          description: "",
        })),
      };

      let response;

      if (tempProformaInvoiceId) {
        response = await updateTemporaryProformaInvoice(
          tempProformaInvoiceId,
          payload,
        );
      } else {
        response = await createTemporaryProformaInvoice(payload);
        const createdId =
          response?.data?.id ??
          response?.id ??
          response?.temporaryProformaInvoiceId;
        if (createdId) setTempProformaInvoiceId(Number(createdId));
      }

      // re-fetch و ارسال نتیجه به parent
      const refreshed = await getTemporaryProformaInvoice(+opportunityId!);
      const serverData = refreshed?.data ?? refreshed;
      const mappedItems =
        serverData?.items?.map((item: any) => ({
          ...item,
          materialId: item.stuffId,
          materialName: item.stuffName,
          materialGroupName: item.stuffCategoryName,
          mainUnitTypeName: item.stuffUnitType,
          quantity: item.count,
          salePrice: item.amount,
          discount: item.discountPercent,
          taxEnabled: item.haveTax,
          totalPrice: item.totalAmount,
        })) ?? [];

      onSaved?.(mappedItems);
      toast.success(response?.data ?? "ثبت شد");
    } catch (err) {
      console.log(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const columns: IColumn<any>[] = [
    {
      key: "materialName",
      dataIndex: "materialName",
      title: "نام کالا",
      width: 150,
    },
    {
      key: "groupName",
      dataIndex: "groupName",
      title: "دسته بندی",
      width: 150,
      render: (v) => (v ? v : "-"),
    },
    {
      key: "avalableAmount",
      dataIndex: "avalableAmount",
      title: "موجودی",
      width: 150,
      render: (v) => (v ? v : "-"),
    },
    {
      key: "mainUnitTypeName",
      dataIndex: "mainUnitTypeName",
      title: "نوع واحد کالا",
      width: 150,
    },
    {
      key: "quantity",
      dataIndex: "quantity",
      title: "تعداد",
      width: 120,
      render: (value, row) => (
        <input
          type="text"
          inputMode="numeric"
          value={toPersianDigits(value ?? 1)}
          onChange={(e) =>
            onQuantityChange(
              row.id,
              Math.max(1, Number(toEnglishDigits(e.target.value)) || 1),
            )
          }
          className="w-20 rounded border border-gray-300 px-2 py-1 text-center"
        />
      ),
    },
    {
      key: "salePrice",
      dataIndex: "salePrice",
      title: "قیمت فروش",
      width: 120,
      render: (value, row) => (
        <input
          type="text"
          inputMode="numeric"
          value={formatAmount(value)}
          onChange={(e) =>
            onSalePriceChange(
              row.id,
              Math.max(0, Number(toNumericValue(e.target.value)) || 0),
            )
          }
          className="w-32 rounded border border-gray-300 px-2 py-1 text-center"
        />
      ),
    },
    {
      key: "discount",
      dataIndex: "discount",
      title: "تخفیف",
      width: 120,
      render: (value, row) => (
        <input
          type="text"
          inputMode="numeric"
          value={formatAmount(value)}
          onChange={(e) =>
            onDiscountChange(
              row.id,
              Math.max(0, Number(toNumericValue(e.target.value)) || 0),
            )
          }
          className="w-28 rounded border border-gray-300 px-2 py-1 text-center"
        />
      ),
    },
    {
      key: "valueAddedPercent",
      dataIndex: "valueAddedPercent",
      title: "مالیات",
      width: 120,
      render: (_, row) => (
        <label className="flex items-center justify-center gap-1">
          <Checkbox
            size="small"
            checked={Boolean(row.taxEnabled)}
            onChange={(e) => onTaxChange(row.id, e.target.checked)}
          />
        </label>
      ),
    },
    {
      key: "totalPrice",
      dataIndex: "totalPrice",
      title: "قیمت کل",
      width: 120,
      render: (_, row) => formatAmount(calculateTotalPrice(row)),
    },
    {
      key: "actions",
      dataIndex: "id",
      title: "عملیات",
      width: 80,
      render: (_, row) => (
        <TooltipUI title="حذف">
          <button
            type="button"
            className="text-rose-600 hover:text-rose-800"
            onClick={() => onRemove(row.id)}
          >
            <ICONS.Remove className="size-4" />
          </button>
        </TooltipUI>
      ),
    },
  ];

  return (
    <form className="w-full" onSubmit={handleSubmit(onSubmit)}>
      <MuiTable columns={columns} data={data} rowKey="id" onClick={() => {}} />

      <div className="relative w-full flex items-center px-2 py-3">
        <div className="text-sm font-semibold">
          <span>جمع کل: {formatAmount(grandTotal)} ریال</span>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2">
          <SubmitButtons isShowCancelBtn={false} disabled={isLoading} />
        </div>
      </div>
    </form>
  );
}
