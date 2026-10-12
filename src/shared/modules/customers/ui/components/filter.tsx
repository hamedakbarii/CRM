// Filter.tsx
import { MenuItem, Select } from "@mui/material";
import { useCustomersCtx } from "../context/hooks";
import { CustomerFilterTypeEnum } from "../context/interface";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";

const CustomerFilterTypeLabel: Record<CustomerFilterTypeEnum, string> = {
  [CustomerFilterTypeEnum.All]: "همه مشتریان",
  [CustomerFilterTypeEnum.CustomersNeedSupport]: "مشتریان نیاز به پشتیبانی",
  [CustomerFilterTypeEnum.HasExpiringSupport]: "مشتریان بالقوه پشتیبانی",
  [CustomerFilterTypeEnum.ManagementFollowUp]: "مشتریان نیاز به پیگیری",
};

const customerFilterOptions = Object.entries(CustomerFilterTypeEnum)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: CustomerFilterTypeLabel[v as CustomerFilterTypeEnum],
    value: v as CustomerFilterTypeEnum,
  }));

export default function Filter() {
  const {
    states: {
      isLoading,
      productsList,
      customerFilter,   // 👈 فیلتر فعلی از Context
      productId,        // 👈 محصول فعلی از Context
    },
    actions: {
      setCustomerFilter, // 👈
      setProductId,      // 👈
      setPageNumber,     // 👈 برای ریست به صفحه اول
    },
    handlers: { getCustomersList },
  } = useCustomersCtx();

  const isAllCustomers = customerFilter === CustomerFilterTypeEnum.All;

  const handleSearch = () => {
    // ریست به صفحه اول
    setPageNumber(1);

    // صدا زدن با پارامترهای فعلی
    getCustomersList({
      filterStatus: customerFilter,
      productId: productId,
    });
  };

  const handleFilterChange = (newFilter: CustomerFilterTypeEnum) => {
    setCustomerFilter(newFilter);

    // ریست محصول وقتی All انتخاب میشه
    if (newFilter === CustomerFilterTypeEnum.All) {
      setProductId(null);
    }

    // ⚠️ مهم: getCustomersList رو صدا نزن اینجا چون setCustomerFilter هنوز commit نشده
    // به جاش بعد از setCustomerFilter، خود Context یه useEffect داره که
    // با تغییر customerFilter، دوباره fetch می‌کنه (useEffect موجود در Context)
  };

  const handleProductChange = (value: number) => {
    setProductId(value);
    setPageNumber(1); // ریست به صفحه اول
  };

  return (
    <div className="w-full max-w-lg flex items-center justify-end scale-75 sm:scale-100 -translate-x-4 sm:translate-x-0">
      <div className="flex items-center gap-1.5 w-full">
        <Select
          disabled={isLoading}
          fullWidth
          size="small"
          required
          value={customerFilter}
          onChange={(e) =>
            handleFilterChange(e.target.value as CustomerFilterTypeEnum)
          }
        >
          {customerFilterOptions.map((o) => (
            <MenuItem key={o.label} value={o.value}>
              <div className="flex items-center gap-2">
                <p className="text-sm">{o.label}</p>
              </div>
            </MenuItem>
          ))}
        </Select>

        <Select
          disabled={isLoading || isAllCustomers}
          fullWidth
          size="small"
          required={!isAllCustomers}
          value={productId || ""}
          onChange={(e) => handleProductChange(Number(e.target.value))}
          displayEmpty
          renderValue={(value) => {
            if (!value) return <em className="text-sm">انتخاب محصول</em>;
            const product = productsList?.list?.find((p) => p.id === value);
            return product?.name || "";
          }}
        >
          <MenuItem value="" disabled>
            <em className="text-sm">انتخاب محصول</em>
          </MenuItem>
          {productsList?.list?.map((o) => (
            <MenuItem key={o.id} value={o.id}>
              <div className="flex items-center gap-2">
                <p>{o.name}</p>
              </div>
            </MenuItem>
          ))}
        </Select>

        <ButtonUI
          style={{ backgroundColor: "gray" }}
          variant="contained"
          color="secondary"
          onClick={handleSearch}
          disabled={isLoading || (!isAllCustomers && !productId)}
        >
          <ICONS.Search />
        </ButtonUI>
      </div>
    </div>
  );
}