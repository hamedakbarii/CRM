import { MenuItem, Select } from "@mui/material";
import { useSalesProspectCtx } from "../context/hooks";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

export default function Filter() {
  const {
    states: { isLoading, onlyMyProspects },
    actions: { setOnlyMyProspects },
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const { userInfo } = useAppSelector((s) => s.user);

  return (
    <div className="ml-4">
      <Select
        size="small"
        value={onlyMyProspects ? "mine" : "all"}
        disabled={isLoading}
        onChange={(event) => {
          const isMine = event.target.value === "mine";
          setOnlyMyProspects(isMine);
          getSalesProspectList({
            reset: true,
            employeeId: isMine ? userInfo?.employeeId : null,
          });
        }}
        sx={{ minWidth: 200 }}
      >
        <MenuItem value="all">همه</MenuItem>
        <MenuItem value="mine">سرنخ‌های من</MenuItem>
      </Select>
    </div>
  );
}
