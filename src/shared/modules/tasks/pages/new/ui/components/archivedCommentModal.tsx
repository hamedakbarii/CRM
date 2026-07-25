import { DialogUI } from "@/shared/ui/dialogUI";

interface IArchivedCommntModalProps {
  open: any;
  title: string;
  onClose: any;
}

export default function ArchivedCommentModal({
  open,
  title,
  onClose,
}: IArchivedCommntModalProps) {
  return (
    <DialogUI open={open} title={title} onClose={onClose}>
      <div>test</div>
    </DialogUI>
  );
}
