import { DialogUI } from "@/shared/ui/dialogUI";
import { WriteTaskComment } from "./writeTaskComment";

interface SubmitCommentModalProps {
  onAddComment: any;
  isAddingComment: any;
  onClose: () => void;
}

export default function SubmitCommentModal({
  onAddComment,
  isAddingComment,
  onClose,
}: SubmitCommentModalProps) {
  return (
    <DialogUI open title="ثبت نظر" onClose={onClose}>
      <div className="px-2">
        <WriteTaskComment
          disabled={isAddingComment}
          onSubmit={onAddComment}
          onClose={onClose}
        />
      </div>
    </DialogUI>
  );
}
