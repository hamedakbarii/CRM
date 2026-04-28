import { MenuItem, Select } from "@mui/material";
import { useCustomersCtx } from "../context/hooks";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import { CustomerFilterTypeEnum, ICustomerParams } from "../context/interface";

const CustomerFilterTypeLabel: Record<CustomerFilterTypeEnum, string> = {
  [CustomerFilterTypeEnum.All]: "همه مشتریان",
  [CustomerFilterTypeEnum.NeedSupport]: "مشتریان نیاز به پشتیبانی",
  [CustomerFilterTypeEnum.PotentialSupport]: "مشتریان بالقوه پشتیبانی",
  [CustomerFilterTypeEnum.NeedFollowUp]: "مشتریان نیاز به پیگیری",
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

  const onChange = (customerFilter: CustomerFilterTypeEnum) => {
    const staleParams = localStorageUtils.getItem(
      localStoragesName.customerParamsKey,
    ) as ICustomerParams | undefined;

    switch (customerFilter) {
      case CustomerFilterTypeEnum.All:
        localStorageUtils.setItem(localStoragesName.customerParamsKey, {
          ...staleParams,
          customerFilter,
          needSupportFilter: undefined,
          potentialSupportFilter: undefined,
          needFollowUpFilter: undefined,
        });
        // getCustomersList({ filterStatus: CustomerFilterTypeEnum.All });
        break;

      case CustomerFilterTypeEnum.NeedSupport:
        localStorageUtils.setItem(localStoragesName.customerParamsKey, {
          ...staleParams,
          customerFilter,
          needSupportFilter: true,
          potentialSupportFilter: undefined,
          needFollowUpFilter: undefined,
        });
        // getCustomersList({ needSupport: true });
        break;

      case CustomerFilterTypeEnum.PotentialSupport:
        localStorageUtils.setItem(localStoragesName.customerParamsKey, {
          ...staleParams,
          customerFilter,
          needSupportFilter: undefined,
          potentialSupportFilter: true,
          needFollowUpFilter: undefined,
        });
        // getCustomersList({ potentialSupport: true });
        break;

      case CustomerFilterTypeEnum.NeedFollowUp:
        localStorageUtils.setItem(localStoragesName.customerParamsKey, {
          ...staleParams,
          customerFilter,
          needSupportFilter: undefined,
          potentialSupportFilter: undefined,
          needFollowUpFilter: true,
        });
        // getCustomersList({ needFollowUp: true });
        break;

      default:
        localStorageUtils.setItem(localStoragesName.customerParamsKey, {
          ...staleParams,
          customerFilter,
        });
        getCustomersList({});
        break;
    }

    setCustomerFilter(customerFilter);
  };

  return (
    <div className="w-full max-w-lg flex items-center justify-end scale-75 sm:scale-100 -translate-x-4 sm:-translate-x-0">
      <div className="flex items-center gap-1.5 w-full max-w-50">
        <Select
          disabled={isLoading}
          fullWidth
          size="small"
          required
          value={customerFilter || CustomerFilterTypeEnum.All}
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
