import { z } from "zod";
import { useEffect, useState } from "react";

import { useInView } from "@/shared/hooks/useInView";
import { createTaskComment, getTaskComments } from "../../../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
// import { cn } from "@/shared/lib";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import toast from "@/shared/ui/toast";
// import { ButtonUI } from "@/shared/ui/buttonUI";
// import { PaginationUI } from "@/shared/ui/paginationUI";
// import { TextFieldUI } from "@/shared/ui/textFieldUI";

// import { WriteTaskComment } from "./writeTaskComment";
import CommentItem from "./commentItem";
import { WriteTaskCommentSchema } from "../../../shared/schema";

import { IGetTaskCommentsResponse } from "../../../../services/models/getTaskComments";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import SubmitCommentModal from "./submitCommentModal";

interface CommnetsProps {
  taskId: number;
  headerTitle?: string;
  headerSubtitle?: string;
}

type IForm = z.infer<typeof WriteTaskCommentSchema>;

const TaskCommnets = ({
  taskId,
  headerTitle,
  // headerSubtitle,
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
      <div className="relative space-y-1">
        {headerTitle && (
          <ButtonUI
            className="bg-gray-200 text-black!"
            onClick={() => {
              setIsShowSubmitCommentModal(true);
            }}
          >
            {headerTitle}
          </ButtonUI>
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
