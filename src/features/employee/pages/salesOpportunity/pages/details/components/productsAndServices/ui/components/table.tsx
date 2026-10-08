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
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { TooltipUI } from "@/shared/ui/tooltipUI";

interface IGetTemporaryProformaInvoice {
  id: number;
  opportunityId: number;
  items: {
    id: number;
    stuffCategoryId: number;
    stuffCategoryName: string;
    stuffId: number;
    stuffName: string;
    stuffUnitType: string;
    count: number;
    amount: number;
    discountPercent: number;
    haveTax: boolean;
    totalAmount: number;
  }[];
}

const toEnglishDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));

const toNumericValue = (value: string) =>
  toEnglishDigits(value).replace(/[٬,\s]/g, "");

const formatAmount = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") return "";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "";

  return toPersianDigits(amount.toLocaleString("en-US"));
};

const mapServerItem = (
  item: IGetTemporaryProformaInvoice["items"][number],
) => ({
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
});

export default function Table({
  data,
  onSaved,
  // onProductsChange,
  onQuantityChange,
  onSalePriceChange,
  onDiscountChange,
  onTaxChange,
  onRemove,
}: {
  data: any[];
  onSaved?: (products: any[]) => void;
  onProductsChange?: (products: any[]) => void;
  onQuantityChange: (id: string | number, quantity: number) => void;
  onSalePriceChange: (id: string | number, salePrice: number) => void;
  onDiscountChange: (id: string | number, discount: number) => void;
  onTaxChange: (id: string | number, taxEnabled: boolean) => void;
  onRemove: (id: string | number) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [tempProformaInvoiceId, setTempProformaInvoiceId] = useState<
    number | null
  >(null);
  const [datFromServer, setDataFromServer] =
    useState<IGetTemporaryProformaInvoice>();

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

  const updateServerItem = useCallback(
    (
      id: string | number,
      changes: Partial<IGetTemporaryProformaInvoice["items"][number]>,
    ) => {
      setDataFromServer((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === id ? { ...item, ...changes } : item,
              ),
            }
          : current,
      );
    },
    [],
  );

  const handleQuantityChange = (id: string | number, quantity: number) => {
    if (data.some((item) => item.id === id)) {
      onQuantityChange(id, quantity);
      return;
    }

    updateServerItem(id, { count: quantity });
  };

  const handleSalePriceChange = (id: string | number, salePrice: number) => {
    if (data.some((item) => item.id === id)) {
      onSalePriceChange(id, salePrice);
      return;
    }

    updateServerItem(id, { amount: salePrice });
  };

  const handleDiscountChange = (id: string | number, discount: number) => {
    if (data.some((item) => item.id === id)) {
      onDiscountChange(id, discount);
      return;
    }

    updateServerItem(id, { discountPercent: discount });
  };

  const handleTaxChange = (id: string | number, taxEnabled: boolean) => {
    if (data.some((item) => item.id === id)) {
      onTaxChange(id, taxEnabled);
      return;
    }

    updateServerItem(id, { haveTax: taxEnabled });
  };

  const handleRemove = (id: string | number) => {
    if (data.some((item) => item.id === id)) {
      onRemove(id);
      return;
    }

    setDataFromServer((current) =>
      current
        ? { ...current, items: current.items.filter((item) => item.id !== id) }
        : current,
    );
  };

  const serverData = useMemo(
    () => datFromServer?.items?.map(mapServerItem) ?? [],
    [datFromServer?.items],
  );

  const tableData = useMemo(() => {
    const localItemIds = new Set(data.map((item) => item.id));
    return [
      ...serverData.filter((item) => !localItemIds.has(item.id)),
      ...data,
    ];
  }, [data, serverData]);

  const grandTotal = tableData.reduce(
    (sum, row) => sum + calculateTotalPrice(row),
    0,
  );

  const fetchData = useCallback(async () => {
    if (!opportunityId) return undefined;

    const response = await getTemporaryProformaInvoice(+opportunityId);
    const serverData = response?.data ?? response;
    setDataFromServer(serverData);
    setTempProformaInvoiceId(
      Number(serverData?.id ?? serverData?.temporaryProformaInvoiceId) || null,
    );
    return serverData as IGetTemporaryProformaInvoice;
  }, [opportunityId]);

  const onSubmit = async () => {
    setIsLoading(true);
    try {
      const payload: any = {
        opportunityId: Number(opportunityId),
        items: tableData.map((row) => ({
          id: row.id ?? 0,
          stuffCategoryId: row.stuffCategoryId ?? row.materialGroupId ?? 0,
          stuffCategoryName:
            row.stuffCategoryName ?? row.materialGroupName ?? "",
          stuffId: row.stuffId ?? row.id,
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

        if (createdId) {
          setTempProformaInvoiceId(Number(createdId));
        }
      }

      const savedData = await fetchData();
      onSaved?.(savedData?.items?.map(mapServerItem) ?? []);
      toast.success(response?.data ?? "ثبت شد");
    } catch (err) {
      console.log(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // useEffect(() => {
  //   onProductsChange?.(tableData);
  // }, [onProductsChange, tableData]);

  const columns: IColumn<any>[] = [
    {
      key: "materialName",
      dataIndex: "materialName",
      title: "نام کالا",
      width: 150,
    },
    {
      key: "materialGroupName",
      dataIndex: "materialGroupName",
      title: "دسته بندی",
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
          onChange={(event) =>
            handleQuantityChange(
              row.id,
              Math.max(1, Number(toEnglishDigits(event.target.value)) || 1),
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
          onChange={(event) =>
            handleSalePriceChange(
              row.id,
              Math.max(0, Number(toNumericValue(event.target.value)) || 0),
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
          onChange={(event) =>
            handleDiscountChange(
              row.id,
              Math.max(0, Number(toNumericValue(event.target.value)) || 0),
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
            onChange={(event) => handleTaxChange(row.id, event.target.checked)}
          />
          {/* <span>{toPersianDigits(row.valueAddedPercent ?? 0)}٪</span> */}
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
            title="حذف"
            className="text-rose-600 hover:text-rose-800"
            onClick={() => handleRemove(row.id)}
          >
            <ICONS.Remove className="size-4" />
          </button>
        </TooltipUI>
      ),
    },
  ];

  return (
    <form className="w-full" onSubmit={handleSubmit(onSubmit)}>
      <MuiTable
        columns={columns}
        data={tableData}
        rowKey="id"
        onClick={() => {}}
      />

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
