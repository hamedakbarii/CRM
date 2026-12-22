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
  handleSubmit: any;
  onSubmit: any;
  onError: any;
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
  handleSubmit,
  onSubmit,
  onError,
}: ShowCommentModalProps) {

    const handleConfirmAndSubmit = () => {
    // اول تغییر کارمند رو تایید کن
    handleConfirmEmployeeChange();
    
    // بعد از تایید، فرم رو سابمیت کن
    // با یه تاخیر کوچیک تا مطمئن بشیم state به‌روز شده
    setTimeout(() => {
      handleSubmit(onSubmit, onError)();
    }, 100);
  };

  return (
    <DialogUI
      onClose={() => {
        if (!isPending) {
          setShowCommentModal(false);
          if (pendingEmployeeChange?.oldEmployee) {
            // برگرداندن مقدار انتخاب‌شده قبلی تا اینپوت با مقدار واقعی فرم هم‌خوان بماند
            setValue("employee", { ...pendingEmployeeChange.oldEmployee });
          }
          setPendingEmployeeChange(null);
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
              <div className="flex gap-1">
                <div>
                  در حال تغییر کارمند از{" "}
                  <span className="font-bold! text-gray-800">
                    {pendingEmployeeChange.oldEmployee?.label}
                  </span>{" "}
                </div>

                <div>
                  به{" "}
                  <span className="fonmt-bold! text-gray-800!">
                    {pendingEmployeeChange.newEmployee?.label}
                  </span>
                </div>
              </div>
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
              onClick={handleConfirmAndSubmit}
              // disabled={!getValues("reasonForReferral")}
              className="bg-gray-700!"
            >
              ثبت
            </ButtonUI>
            <ButtonUI
              className="bg-red-500!"
              onClick={() => {
                setShowCommentModal(false);
                if (pendingEmployeeChange?.oldEmployee) {
                  // برگرداندن مقدار انتخاب‌شده قبلی تا اینپوت با مقدار واقعی فرم هم‌خوان بماند
                  setValue("employee", { ...pendingEmployeeChange.oldEmployee });
                }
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
