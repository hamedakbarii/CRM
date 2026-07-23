// Filter.tsx
import { MenuItem, Select } from "@mui/material";
import { useCustomersCtx } from "../context/hooks";
import { CustomerFilterTypeEnum } from "../context/interface";
import { useEffect, useState } from "react";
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
    states: { isLoading, productsList },
    actions: { setProductsList, setProductId },
    handlers: { getCustomersList, getProductsList },
  } = useCustomersCtx();

  const [localFilter, setLocalFilter] = useState<CustomerFilterTypeEnum>(
    CustomerFilterTypeEnum.All,
  );
  const [localProduct, setLocalProduct] = useState<number | null>(null);

  const handleSearch = () => {
    getCustomersList({
      filterStatus: localFilter,
      productId: localProduct,
    });
  };

  const fetchProductsList = async () => {
    try {
      const data = (await getProductsList()) as any;
      setProductsList(data);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchProductsList();
  }, []);

  const isAllCustomers = localFilter === CustomerFilterTypeEnum.All;

  return (
    <div className="w-full max-w-lg flex items-center justify-end scale-75 sm:scale-100 -translate-x-4 sm:translate-x-0">
      <div className="flex items-center gap-1.5 w-full">
        <Select
          disabled={isLoading}
          fullWidth
          size="small"
          required
          value={localFilter}
          onChange={(e) => {
            const newFilter = e.target.value as CustomerFilterTypeEnum;
            setLocalFilter(newFilter);
            if (newFilter === CustomerFilterTypeEnum.All) {
              setLocalProduct(null);
            }
          }}
        >
          {customerFilterOptions.map((o) => (
            <MenuItem key={o.label} value={o.value}>
              <div className="flex items-center gap-2">
                <p>{o.label}</p>
              </div>
            </MenuItem>
          ))}
        </Select>

        <Select
          disabled={isLoading || isAllCustomers}
          fullWidth
          size="small"
          required={!isAllCustomers}
          value={localProduct || ""}
          onChange={(e) => {
            const value = Number(e.target.value);
            setLocalProduct(value);
            setProductId(value);
          }}
          displayEmpty
          renderValue={(value) => {
            if (!value) return <em>انتخاب محصول</em>;
            const product = productsList?.list?.find((p) => p.id === value);
            return product?.name || "";
          }}
        >
          <MenuItem value="" disabled>
            <em>انتخاب محصول</em>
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
          disabled={isLoading || (!isAllCustomers && !localProduct)}
        >
          <ICONS.Search />
        </ButtonUI>
      </div>
    </div>
  );
}
