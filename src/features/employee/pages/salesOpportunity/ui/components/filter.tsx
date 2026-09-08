import { MenuItem, Select } from "@mui/material";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useSalesOpportunityCtx } from "../context/hooks";
import { SalesOpportunityFilter } from "../context/interface";

export default function Filter() {
  const {
    states: { isLoading, opportunityFilter },
    actions: { setOpportunityFilter },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const { userInfo } = useAppSelector((s) => s.user);

  return (
    <div className="ml-4">
      <Select
        size="small"
        value={opportunityFilter}
        disabled={isLoading}
        onChange={(event) => {
          const filter = event.target.value as SalesOpportunityFilter;
          const isMine = filter === "mine";
          const stage =
            filter === "success" ? 5 : filter === "failed" ? 6 : null;

          setOpportunityFilter(filter);
          getAllSalesOpportunityAsync({
            reset: true,
            employeeId: isMine ? userInfo?.employeeId : null,
            salesOpportunityStage: stage,
          });
        }}
        sx={{ minWidth: 200 }}
      >
        <MenuItem value="all">همه</MenuItem>
        <MenuItem value="mine">فرصت های من</MenuItem>
        <MenuItem value="success">فرصت های فروش موفق</MenuItem>
        <MenuItem value="failed">فرصت های فروش ناموفق</MenuItem>
      </Select>
    </div>
  );
}
