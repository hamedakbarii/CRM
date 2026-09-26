import { useEffect, useState } from "react";
import {
  Checkbox,
  FormControlLabel,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Skeleton,
  TextField,
} from "@mui/material";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import toast from "@/shared/ui/toast";
import { getAllSalesOpportunity, sendSmsToOpportunity } from "../../services";
import { useSalesOpportunityCtx } from "../context/hooks";
import SmsCoastModal from "./smsCoastModal";

interface IOpportunitySmsRow {
  id: number;
  name: string;
  contactCount: number;
}

interface ISendSmsModalProps {
  selectedOpportunity: any;
  onClose: () => void;
}

export default function SendSmsModal({
  selectedOpportunity,
  onClose,
}: ISendSmsModalProps) {
  const {
    states: { pageSize, opportunityFilter },
  } = useSalesOpportunityCtx();
  const currentEmployeeId = useAppSelector(
    (state) => state.user.userInfo?.employeeId,
  );
  const [opportunities, setOpportunities] = useState<IOpportunitySmsRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [sendContact, setSendContact] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isShowCostModal, setIsShowCostModal] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadOpportunities = async () => {
      setIsLoading(true);
      try {
        const opportunitiesList: any[] = [];
        const salesOpportunityStage =
          opportunityFilter === "success"
            ? 5
            : opportunityFilter === "failed"
              ? 6
              : null;
        let pageNumber = 1;
        let totalPages = 1;

        do {
          const response = await getAllSalesOpportunity(
            {
              pageNumber,
              pageSize,
              employeeId:
                opportunityFilter === "mine" ? currentEmployeeId : null,
              salesOpportunityStage,
            },
            { signal: controller.signal },
          );
          const pageData = response?.data;
          if (!pageData) break;

          opportunitiesList.push(...(pageData.list ?? []));
          totalPages = pageData.pagination?.totalPages ?? 1;
          pageNumber += 1;
        } while (pageNumber <= totalPages && !controller.signal.aborted);

        if (controller.signal.aborted) return;

        const selectedId = selectedOpportunity?.id;
        const rows = opportunitiesList
          .filter((item) => item.id !== selectedId)
          .map((item) => ({
            id: item.id,
            name: item.title || item.opportunityAccountName || "-",
            contactCount: Number(item.contactCount ?? item.contactsCount ?? 0),
          }));

        if (selectedOpportunity) {
          rows.unshift({
            id: selectedOpportunity.id,
            name:
              selectedOpportunity.title ||
              selectedOpportunity.opportunityAccountName ||
              "-",
            contactCount: Number(
              selectedOpportunity.contactCount ??
                selectedOpportunity.contactsCount ??
                0,
            ),
          });
        }

        setOpportunities(rows);
        setSelectedIds(selectedId ? [selectedId] : rows.map((row) => row.id));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("ERROR_LOADING_OPPORTUNITIES_FOR_SMS", error);
          toast.error("خطا در دریافت فهرست فرصت‌ها");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    loadOpportunities();
    return () => controller.abort();
  }, [currentEmployeeId, opportunityFilter, pageSize, selectedOpportunity]);

  const selectedOpportunityIds = opportunities
    .filter((opportunity) => selectedIds.includes(opportunity.id))
    .map((opportunity) => opportunity.id);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(opportunities.map((opportunity) => opportunity.id));
      return;
    }
    setSelectedIds(selectedOpportunity ? [selectedOpportunity.id] : []);
  };

  const handleSend = async () => {
    setIsSending(true);
    try {
      const response = await sendSmsToOpportunity({
        opportunityIds: selectedOpportunityIds,
        sendContact,
        message: message.trim(),
      });
      if (response?.message) toast.success(response.message);
      setIsShowCostModal(false);
      onClose();
    } catch (error) {
      console.error("ERROR_SENDING_OPPORTUNITY_SMS", error);
      toast.error("خطا در ارسال پیامک");
    } finally {
      setIsSending(false);
    }
  };

  const handleOpenCost = () => {
    if (!selectedOpportunityIds.length) {
      toast.error("حداقل یک فرصت را انتخاب کنید");
      return;
    }
    if (!message.trim()) {
      toast.error("لطفا متن پیامک را وارد کنید");
      return;
    }
    setIsShowCostModal(true);
  };

  const totalContacts = opportunities.reduce(
    (total, opportunity) => total + opportunity.contactCount,
    0,
  );
  const selectedContacts = opportunities.reduce(
    (total, opportunity) =>
      total +
      (selectedIds.includes(opportunity.id) ? opportunity.contactCount : 0),
    0,
  );

  return (
    <>
      <DialogUI
        open
        title="ارسال پیامک"
        onClose={onClose}
        maxWidth="md"
        fullWidth
        showFullScreen={false}
      >
        <div className="flex items-start justify-center gap-4">
          <div className="w-full">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-sm">
                انتخاب فرصت‌ها
                {selectedOpportunity?.title &&
                  ` (${selectedOpportunity.title})`}
              </p>
              {!isLoading && opportunities.length > 0 && (
                <FormControlLabel
                  sx={{
                    "& .MuiFormControlLabel-label": {
                      fontSize: "0.75rem",
                    },
                  }}
                  label="انتخاب همه"
                  control={
                    <Checkbox
                      size="small"
                      checked={selectedIds.length === opportunities.length}
                      indeterminate={
                        selectedIds.length > 0 &&
                        selectedIds.length < opportunities.length
                      }
                      onChange={(_, checked) => handleSelectAll(checked)}
                    />
                  }
                />
              )}
            </div>

            <TableContainer component={Paper} sx={{ maxHeight: 302 }}>
              <Table
                size="small"
                stickyHeader
                sx={{
                  "& .MuiTableRow-root": {
                    height: "28px !important",
                  },
                  "& .MuiTableCell-root": {
                    padding: "0px 2px !important",
                    height: "18px !important",
                    lineHeight: "18px",
                    fontSize: "11px",
                    whiteSpace: "nowrap",
                  },
                  "& .MuiCheckbox-root": {
                    padding: "0px",
                    transform: "scale(0.7)",
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ height: "32px" }}>
                    <TableCell
                      align="center"
                      sx={{ padding: "0 4px", height: "24px" }}
                    >
                      انتخاب
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ padding: "0 4px", height: "24px" }}
                    >
                      عنوان فرصت
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ padding: "0 4px", height: "24px" }}
                    >
                      تعداد مخاطب
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <TableRow key={index} sx={{ height: "32px" }}>
                        <TableCell align="center" sx={{ padding: "2px 4px" }}>
                          <Skeleton
                            variant="rectangular"
                            width={20}
                            height={20}
                            className="mx-auto"
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ padding: "2px 4px" }}>
                          <Skeleton
                            variant="text"
                            width="80%"
                            className="mx-auto"
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ padding: "2px 4px" }}>
                          <Skeleton
                            variant="text"
                            width="45%"
                            className="mx-auto"
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : opportunities.length ? (
                    opportunities.map((opportunity) => (
                      <TableRow
                        key={opportunity.id}
                        sx={{
                          height: "32px",
                          "&:nth-of-type(odd)": {
                            backgroundColor: "#f5f5f5",
                          },
                        }}
                      >
                        <TableCell align="center" sx={{ padding: "2px 4px" }}>
                          <Checkbox
                            size="small"
                            checked={selectedIds.includes(opportunity.id)}
                            disabled={
                              isSending ||
                              (selectedOpportunity?.id === opportunity.id &&
                                !selectedIds.includes(opportunity.id))
                            }
                            onChange={(_, checked) =>
                              setSelectedIds((current) =>
                                checked
                                  ? [...current, opportunity.id]
                                  : current.filter(
                                      (id) => id !== opportunity.id,
                                    ),
                              )
                            }
                            sx={{
                              padding: 0,
                              transform: "scale(0.8)",
                            }}
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ padding: "2px 4px" }}>
                          {opportunity.name}
                        </TableCell>
                        <TableCell align="center" sx={{ padding: "2px 4px" }}>
                          {toPersianDigits(opportunity.contactCount)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow sx={{ height: "32px" }}>
                      <TableCell
                        colSpan={3}
                        align="center"
                        sx={{ padding: "2px 4px" }}
                      >
                        فرصتی برای نمایش وجود ندارد
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <div className="flex items-center justify-between mt-2">
              <div className="text-xs text-gray-500">
                {toPersianDigits(selectedIds.length)} از{" "}
                {toPersianDigits(opportunities.length)} فرصت انتخاب شده،{" "}
                {toPersianDigits(selectedContacts)} از{" "}
                {toPersianDigits(totalContacts)} مخاطب
              </div>
              <FormControlLabel
                disabled={isSending}
                label="ارسال به مخاطبین فرصت"
                control={
                  <Checkbox
                    size="small"
                    checked={sendContact}
                    onChange={(_, checked) => setSendContact(checked)}
                  />
                }
              />
            </div>
          </div>

          <div className="w-full flex flex-col gap-2 mt-2">
            <p className="font-semibold text-sm">متن پیامک</p>
            <TextField
              multiline
              minRows={12}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              disabled={isSending}
              placeholder="متن پیامک خود را وارد کنید..."
              inputProps={{ maxLength: 2000 }}
            />
            <p className="text-left text-xs text-gray-500">
              {toPersianDigits(message.length)} کاراکتر
            </p>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white flex items-center justify-center gap-2 py-2 mt-3">
          <SubmitButtons
            loading={isSending}
            disabled={isSending || isLoading}
            submitLabel="محاسبه و ارسال"
            cancelLabel="لغو"
            onCancel={onClose}
            onSubmit={handleOpenCost}
          />
        </div>
      </DialogUI>

      {isShowCostModal && (
        <SmsCoastModal
          opportunityIds={selectedOpportunityIds}
          message={message}
          sendContact={sendContact}
          isSending={isSending}
          onClose={() => setIsShowCostModal(false)}
          onConfirm={handleSend}
        />
      )}
    </>
  );
}
