import { ButtonUI } from "@/shared/ui/buttonUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { Stack, Typography } from "@mui/material";
import NewEditor from "../../../new/ui/components/NewEditor";

interface ShowCommentModalProps {
  isPending: any;
  setShowCommentModal: any;
  setPendingEmployeeChange: any;
  setValue: any;
  showCommentModal: any;
  pendingEmployeeChange: any;
  control: any;
  handleConfirmEmployeeChange: any;
  errors: any;
}

export default function ShowCommentModal({
  isPending,
  setShowCommentModal,
  setPendingEmployeeChange,
  setValue,
  showCommentModal,
  pendingEmployeeChange,
  control,
  handleConfirmEmployeeChange,
  errors,
}: ShowCommentModalProps) {
  return (
    <DialogUI
      onClose={() => {
        if (!isPending) {
          setShowCommentModal(false);
          setPendingEmployeeChange(null);
          // reset کردن reasonForReferral
          setValue("reasonForReferral", "");
        }
      }}
      open={showCommentModal}
      title="تغییر کارمند"
      maxWidth="sm"
      fullWidth
    >
      <div className="p-4">
        <Stack spacing={2}>
          <Typography variant="body2" color="textSecondary">
            {pendingEmployeeChange && (
              <>
                در حال تغییر کارمند از{" "}
                <strong>
                  {pendingEmployeeChange.oldEmployee?.label || "نامشخص"}
                </strong>{" "}
                به{" "}
                <strong>
                  {pendingEmployeeChange.newEmployee?.label || "نامشخص"}
                </strong>
              </>
            )}
            <br />
            لطفاً دلیل این تغییر را وارد کنید:
          </Typography>

          <FormField
            control={control}
            name="reasonForReferral"
            errors={errors}
            renderField={(field) => (
              <NewEditor field={field} isLessHeight={true} />
            )}
          />

          <div className="flex justify-center gap-2 mt-2">
            <ButtonUI
              variant="contained"
              onClick={handleConfirmEmployeeChange}
              // disabled={!getValues("reasonForReferral")}
              className="bg-gray-700!"
            >
              ثبت
            </ButtonUI>
            <ButtonUI
              className="bg-red-500!"
              onClick={() => {
                setShowCommentModal(false);
                setPendingEmployeeChange(null);
                setValue("reasonForReferral", "");
              }}
            >
              انصراف
            </ButtonUI>
          </div>
        </Stack>
      </div>
    </DialogUI>
  );
}
