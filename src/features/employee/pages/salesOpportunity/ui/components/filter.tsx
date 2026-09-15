import { MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useSalesOpportunityCtx } from "../context/hooks";
import { SalesOpportunityFilter } from "../context/interface";
import localStorageUtils from "@/shared/lib/utils/localStorage";

const FILTER_KEY = "opportunityFilter";

const getStageByFilter = (filter: SalesOpportunityFilter): number | null => {
  if (filter === "success") return 5;
  if (filter === "failed") return 6;
  return null;
};

export default function Filter() {
  const {
    states: { isLoading, opportunityFilter },
    actions: { setOpportunityFilter },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const { userInfo } = useAppSelector((s) => s.user);

  const onChangeHandler = (event: SelectChangeEvent) => {
    const filter = event.target.value as SalesOpportunityFilter;
    const isMine = filter === "mine";

    setOpportunityFilter(filter);
    getAllSalesOpportunityAsync({
      reset: true,
      employeeId: isMine ? userInfo?.employeeId : null,
      salesOpportunityStage: getStageByFilter(filter),
    });

    localStorageUtils.setItem(FILTER_KEY, filter);
  };

  return (
    <div className="ml-4">
      <Select
        size="small"
        value={opportunityFilter}
        disabled={isLoading}
        onChange={onChangeHandler}
        sx={{ minWidth: 250 }}
      >
        <MenuItem value="all">همه</MenuItem>
        <MenuItem value="mine">فرصت های من</MenuItem>
        <MenuItem value="success">فرصت های فروش موفق</MenuItem>
        <MenuItem value="failed">فرصت های فروش ناموفق</MenuItem>
      </Select>
    </div>
  );
}
