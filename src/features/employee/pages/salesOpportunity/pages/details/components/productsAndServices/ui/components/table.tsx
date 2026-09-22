import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { ICONS } from "@/shared/constants/icons";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { Checkbox } from "@mui/material";
import { SubmitButtons } from "@/shared/ui/submitButtons";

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

export default function Table({
  data,
  onQuantityChange,
  onSalePriceChange,
  onDiscountChange,
  onTaxChange,
  onRemove,
}: {
  data: any[];
  onQuantityChange: (id: string | number, quantity: number) => void;
  onSalePriceChange: (id: string | number, salePrice: number) => void;
  onDiscountChange: (id: string | number, discount: number) => void;
  onTaxChange: (id: string | number, taxEnabled: boolean) => void;
  onRemove: (id: string | number) => void;
}) {
  const calculateTotalPrice = (row: any) => {
    const basePrice =
      (Number(row.salePrice) || 0) * (Number(row.quantity) || 0);
    const afterDiscount = Math.max(0, basePrice - (Number(row.discount) || 0));
    const tax = row.taxEnabled
      ? (afterDiscount * (Number(row.valueAddedPercent) || 0)) / 100
      : 0;

    return afterDiscount + tax;
  };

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
            onQuantityChange(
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
            onSalePriceChange(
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
            onDiscountChange(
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
            onChange={(event) => onTaxChange(row.id, event.target.checked)}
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
        <button
          type="button"
          title="حذف"
          className="text-rose-600 hover:text-rose-800"
          onClick={() => onRemove(row.id)}
        >
          <ICONS.Remove className="size-4" />
        </button>
      ),
    },
  ];

  const grandTotal = data.reduce(
    (sum, row) => sum + calculateTotalPrice(row),
    0,
  );

  return (
    <div className="w-full">
      <MuiTable columns={columns} data={data} rowKey="id" onClick={() => {}} />

      <div className="relative w-full flex items-center px-2 py-3">
        <div className="text-sm font-semibold">
          <span>جمع کل: {formatAmount(grandTotal)}</span>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2">
          <SubmitButtons isShowCancelBtn={false} />
        </div>
      </div>
    </div>
  );
}
