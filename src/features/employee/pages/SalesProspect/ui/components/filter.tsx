import { MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { useSalesProspectCtx } from "../context/hooks";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { useEffect } from "react";

export default function Filter() {
  const {
    states: { isLoading, onlyMyProspects },
    actions: { setOnlyMyProspects },
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const { userInfo } = useAppSelector((s) => s.user);

  const onChangeHandler = (event: SelectChangeEvent<"all" | "mine">) => {
    const isMine = event.target.value === "mine";
    setOnlyMyProspects(isMine);
    getSalesProspectList({
      reset: true,
      employeeId: isMine ? userInfo?.employeeId : null,
    });

    localStorageUtils.setItem("prospectFilter", event.target.value);
  };

  useEffect(() => {
    const savedFilter = localStorageUtils.getItem("prospectFilter") as
      | "all"
      | "mine"
      | null;
    if (savedFilter === "mine") {
      setOnlyMyProspects(true);
    }
  }, []);

  return (
    <div className="ml-4">
      <Select
        size="small"
        value={onlyMyProspects ? "mine" : "all"}
        disabled={isLoading}
        onChange={(event) => {
          onChangeHandler(event);
        }}
        sx={{ minWidth: 250 }}
      >
        <MenuItem value="all">همه</MenuItem>
        <MenuItem value="mine">سرنخ‌های من</MenuItem>
      </Select>
    </div>
  );
}
