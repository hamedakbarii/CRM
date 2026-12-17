import { z } from "zod";
import { useEffect, useState } from "react";
import { useInView } from "@/shared/hooks/useInView";
import { createTaskComment, getTaskComments } from "../../../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import toast from "@/shared/ui/toast";
import CommentItem from "./commentItem";
import { WriteTaskCommentSchema } from "../../../shared/schema";
import { IGetTaskCommentsResponse } from "../../../../services/models/getTaskComments";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import SubmitCommentModal from "./submitCommentModal";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

interface CommnetsProps {
  taskId: number;
  headerTitle?: string;
  headerSubtitle?: string;
  creatorName?: string;
  createDate?: string;
}

type IForm = z.infer<typeof WriteTaskCommentSchema>;

const TaskCommnets = ({
  taskId,
  headerTitle,
  creatorName,
  createDate,
}: CommnetsProps) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const [comments, setComments] = useState<IGetTaskCommentsResponse | null>(
    null,
  );
  const [name, setName] = useState("");
  const [isShowSubmitCommentModal, setIsShowSubmitCommentModal] =
    useState<boolean>(false);
  const [ref, inView] = useInView<HTMLDivElement>({
    threshold: 0.1,
  });

  const {
    isPending,
    isError,
    onSubmit: getComments,
  } = useAbortableCall(
    async (
      values: { reset?: boolean; pn?: number; ps?: number },
      { signal },
    ) => {
      const { pn, ps, reset } = values;

      if (reset) {
        setName("");
      }
      const { data } = await getTaskComments(
        {
          Q: !reset ? (name ? name : undefined) : undefined,
          TaskId: taskId,
          PageNumber: pn ?? 1,
          PageSize: ps ?? 1000,
        },
        { signal },
      );
      if (!data) return;

      return data;
    },
    (data) => {
      setComments(data);
    },
    (error) => console.log("ERROR_IN_GETTING_TASK_COMMENTS", error),
  );

  const { isPending: isAddingComment, onSubmit: onAddComment } =
    useAbortableCall(
      async (values: IForm, { signal }) => {
        if (!userInfo?.employeeId || !taskId) return;

        const { message } = await createTaskComment(
          {
            taskId,
            employeeId: userInfo.employeeId,
            content: values.content,
          },
          { signal },
        );

        return message;
      },
      async () => {
        toast.success("اطلاعات کامنت های تسک با موفقیت ثبت گردید");

        getComments({});
      },
      (error) => console.log("ERROR_IN_SUBMITTING_COMMENT", error),
    );

  useEffect(() => {
    if (inView && !comments) {
      getComments({});
    }
  }, [inView, comments]);

  return (
    <div ref={ref} className="space-y-6 max-h-full w-full lg:w-2/3">
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        {headerTitle && (
          <ButtonUI
            variant="contained"
            startIcon={<ICONS.Chat className="size-4" />}
            className="!bg-gradient-to-r !from-primary-dark !to-green-500 !text-white !shadow-md hover:!shadow-xl rounded-xl px-5 py-2 font-semibold"
            onClick={() => {
              setIsShowSubmitCommentModal(true);
            }}
          >
            {headerTitle}
          </ButtonUI>
        )}

        {creatorName && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-600">
            <span className="text-gray-500">ایجادکننده:</span>
            <span className="font-medium text-gray-700">{creatorName}</span>
            {createDate && (
              <span className="text-gray-400">
                {ToShamsiDate(createDate, "date-time")}
              </span>
            )}
          </div>
        )}
      </div>

      {isPending && (
        <div className="flex items-center justify-center min-h-75 gap-2 border border-gray-300 rounded-sm">
          <ICONS.Loader className="size-5 animate-spin" />
          در حال دریافت لیست نظرات...
        </div>
      )}

      {comments && !isPending && (
        <div className="relative pb-20 overflow-y-auto flex flex-col gap-3">
          {comments.list?.length > 0 ? (
            comments.list.map((c, index) => (
              <CommentItem
                item={c}
                key={index}
                revalidateFn={() => getComments({})}
              />
            ))
          ) : (
            <div className="flex items-center justify-center min-h-65 gap-2 border border-gray-300 rounded-sm">
              نظری یافت نشد
            </div>
          )}
        </div>
      )}

      {isError && (
        <div className="flex items-center justify-center min-h-75 gap-2 border border-gray-300 rounded-sm">
          <ICONS.ServerCrash className="size-5 text-rose-600" />
          مشکلی پیش آمده بعداً تلاش کنید.
        </div>
      )}

      {isShowSubmitCommentModal && (
        <SubmitCommentModal
          isAddingComment={isAddingComment}
          onAddComment={onAddComment}
          onClose={() => {
            setIsShowSubmitCommentModal(false);
          }}
        />
      )}
    </div>
  );
};

export default TaskCommnets;
