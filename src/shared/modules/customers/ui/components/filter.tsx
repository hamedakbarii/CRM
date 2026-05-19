// Filter.tsx
import { MenuItem, Select } from "@mui/material";
import { useCustomersCtx } from "../context/hooks";
import { CustomerFilterTypeEnum } from "../context/interface";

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
    states: { isLoading, customerFilter },
    actions: { setCustomerFilter },
    handlers: { getCustomersList },
  } = useCustomersCtx();

  const onChange = (newFilter: CustomerFilterTypeEnum) => {
    setCustomerFilter(newFilter);
    getCustomersList({ filterStatus: newFilter });
  };

  return (
    <div className="w-full max-w-lg flex items-center justify-end scale-75 sm:scale-100 -translate-x-4 sm:translate-x-0">
      <div className="flex items-center gap-1.5 w-full max-w-50">
        <Select
          disabled={isLoading}
          fullWidth
          size="small"
          required
          value={customerFilter}
          onChange={(e) => onChange(e.target.value as CustomerFilterTypeEnum)}
        >
          {customerFilterOptions.map((o) => (
            <MenuItem key={o.label} value={o.value}>
              <div className="flex items-center gap-2">
                <p>{o.label}</p>
              </div>
            </MenuItem>
          ))}
        </Select>
      </div>
    </div>
  );
}
