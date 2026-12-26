import { z } from "zod";
import { useState } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { deleteTaskComment, editTaskComment } from "../../../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import { useConfirm } from "@/app/providers/confirm/useConfirm";
import toast from "@/shared/ui/toast";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { Dialog, DialogContent } from "@mui/material";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { WriteTaskComment } from "./writeTaskComment";

import { WriteTaskCommentSchema } from "../../../shared/schema";
import { IGetTaskCommentsResponse } from "../../../../services/models/getTaskComments";
import { ICONS } from "@/shared/constants/icons";
import { User } from "@/shared/constants/enums";

interface CommentItemProps {
  item: IGetTaskCommentsResponse["list"][number];
  revalidateFn: () => void;
}

type IForm = z.infer<typeof WriteTaskCommentSchema>;

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

const CommentItem = ({ item, revalidateFn }: CommentItemProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const confirm = useConfirm();

  const [actions, setActions] = useState({
    edit: false,
  });
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);

  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName !== "IMG") return;
    e.preventDefault();
    e.stopPropagation();
    const src = (target as HTMLImageElement).src;
    if (src) setPreviewSrc(src);
  };

  const { isPending: isDeleting, onSubmit: onDelete } = useAbortableCall(
    async (id: number, { signal }) => {
      if (userInfo?.employeeId !== item.employee.id) return;

      const { message } = await deleteTaskComment(id, { signal });

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      revalidateFn();
    },
    (error) => console.error("ERROR_IN_DELETING_TASK_COMMENT", error)
  );

  const { isPending: isEditing, onSubmit: onEdit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (userInfo?.employeeId !== item.employee.id) return;

      const { message } = await editTaskComment(
        {
          id: item.id,
          taskId: item.taskId,
          employeeId: userInfo?.employeeId,
          content: values.content,
        },
        { signal }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      revalidateFn();
    },
    (error) => console.error("ERROR_IN_EDIING_TASK_COMMENT", error)
  );

  const handleDelete = () => {
    confirm({
      description: "آیا از حذف این نظر مطمئنید؟",
    }).then(() => {
      onDelete(item.id);
    });
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex flex-col md:flex-row gap-3 min-w-0">
        {actions.edit ? (
          <WriteTaskComment
            disabled={isEditing}
            content={item.content}
            onSubmit={onEdit}
            onCancel={() => {
              setActions((prev) => ({ ...prev, edit: false }));
            }}
          />
        ) : (
          //  CommentInfo
          <div className="group bg-gray-100 py-2 px-4 space-y-5 rounded-sm w-full min-w-0">
            <div className="flex flex-col sm:flex-row justify-between items-center">
              <div className="flex flex-col sm:flex-row items-center gap-3 text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="relative size-10 rounded-full overflow-hidden">
                    <img
                      src={
                        item.employee.picture
                          ? BASE_URL + item.employee.picture
                          : "/images/noProfile.png"
                      }
                      alt={item.employee.fullname}
                    />
                  </div>
                  <p>{item.employee.fullname}</p>
                </div>
                {/* TODO: Uncomment when createAt added in response */}
                <p className="text-gray-600">
                  {ToShamsiDate(item.createDate, "date-time")}
                </p>
              </div>

              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out !space-x-1">
                {userInfo?.employeeId === item.employee.id && (
                  <TooltipUI title="ویرایش">
                    <ButtonUI
                      disabled={isEditing}
                      onClick={() =>
                        setActions((prev) => ({ ...prev, edit: true }))
                      }
                      className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
                    >
                      <ICONS.Edit className="text-sky-600 size-4" />
                    </ButtonUI>
                  </TooltipUI>
                )}
                {userInfo &&
                  userInfo.userRoles.includes(User.Admin) &&
                  userInfo.employeeId === item.employee.id && (
                    <TooltipUI title="حذف">
                      <ButtonUI
                        disabled={isDeleting}
                        onClick={handleDelete}
                        className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
                      >
                        <ICONS.Remove className="text-rose-600 size-4" />
                      </ButtonUI>
                    </TooltipUI>
                  )}
              </div>
            </div>

            <div
              onClick={handleContentClick}
              className="!space-y-1 min-w-0 max-w-full break-words [overflow-wrap:anywhere] [&_*]:!max-w-full [&_a]:break-all [&_img]:!h-auto [&_img]:cursor-zoom-in [&_p]:break-words [&_pre]:overflow-x-auto [&_pre]:whitespace-pre-wrap [&_table]:block [&_table]:overflow-x-auto [&_td]:break-words [&_th]:break-words"
            >
              <PopoverCol
                className="block min-w-0 max-w-full"
                title={item.content}
                maxLengthValue={100}
                dangerouslySetInnerHTML={{
                  __html: item.content,
                }}
              />
            </div>
          </div>
        )}
      </div>

      <Dialog
        open={!!previewSrc}
        onClose={() => setPreviewSrc(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "transparent",
            boxShadow: "none",
            overflow: "visible",
          },
        }}
      >
        <DialogContent
          onClick={() => setPreviewSrc(null)}
          sx={{
            p: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            cursor: "zoom-out",
          }}
        >
          {previewSrc && (
            <img
              src={previewSrc}
              alt="preview"
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default CommentItem;
