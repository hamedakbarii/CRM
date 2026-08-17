import { ButtonUI } from "@/shared/ui/buttonUI";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import { useState } from "react";

interface ArchivedCommentModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isPending?: boolean;
}

const ArchivedCommentModal = ({
  open,
  onClose,
  onConfirm,
  isPending,
}: ArchivedCommentModalProps) => {
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    if (reason.trim()) {
      onConfirm(reason);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>علت بایگانی</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="لطفاً علت بایگانی را وارد کنید"
          type="text"
          fullWidth
          variant="outlined"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="..."
          multiline
          rows={3}
          disabled={isPending}
        />
      </DialogContent>
      <DialogActions sx={{ display: "flex", justifyContent: "center" }}>
        <ButtonUI
          onClick={handleConfirm}
          variant="contained"
          className={`bg-gray-600! text-white!`}
          disabled={!reason.trim() || isPending}
        >
          تایید
        </ButtonUI>
        <ButtonUI
          onClick={onClose}
          className="bg-red-500! text-white!"
          disabled={isPending}
        >
          انصراف
        </ButtonUI>
      </DialogActions>
    </Dialog>
  );
};

export default ArchivedCommentModal;
