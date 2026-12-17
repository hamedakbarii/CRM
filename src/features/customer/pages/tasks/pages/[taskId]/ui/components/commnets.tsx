import { z } from "zod";
import { useEffect, useState } from "react";

import { useInView } from "@/shared/hooks/useInView";
import { createTaskComment, getTaskComments } from "../../../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { cn } from "@/shared/lib";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import toast from "@/shared/ui/toast";
import { ButtonUI } from "@/shared/ui/buttonUI";
// import { PaginationUI } from "@/shared/ui/paginationUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { WriteTaskComment } from "./writeTaskComment";
import CommentItem from "./commentItem";
import { WriteTaskCommentSchema } from "../../../shared/schema";

import { IGetTaskCommentsResponse } from "../../../../services/models/getTaskComments";
import { ICONS } from "@/shared/constants/icons";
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
  headerSubtitle,
  creatorName,
  createDate,
}: CommnetsProps) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const [comments, setComments] = useState<IGetTaskCommentsResponse | null>(
    null
  );
  const [name, setName] = useState("");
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
      { signal }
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
        { signal }
      );
      if (!data) return;

      return data;
    },
    (data) => {
      setComments(data);
    },
    (error) => console.log("ERROR_IN_GETTING_TASK_COMMENTS", error)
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
          { signal }
        );

        return message;
      },
      async (message) => {
        toast.success(message);

        getComments({});
      },
      (error) => console.log("ERROR_IN_SUBMITTING_COMMENT", error)
    );

  useEffect(() => {
    if (inView && !comments) {
      getComments({});
    }
  }, [inView, comments]);

  return (
    <div ref={ref} className="space-y-6 max-h-full w-full lg:w-2/3">
      <div className="relative space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            {headerTitle && (
              <p className="text-slate-700 font-semibold pr-2">{headerTitle}</p>
            )}
            {headerSubtitle && (
              <p className="text-sm text-gray-400 pr-2">{headerSubtitle}</p>
            )}
          </div>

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

        <div className="px-2">
          <WriteTaskComment
            disabled={isAddingComment}
            onSubmit={onAddComment}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 max-w-sm max-h-full">
        <TextFieldUI label="نظر" value={name} onChange={setName} />
        <ButtonUI
          disabled={isPending}
          type="button"
          onClick={() => getComments({})}
          className="!w-fit lg:!h-fit !px-3 !py-2.5 !min-w-fit"
        >
          {isPending ? (
            <ICONS.Loader className="size-5 animate-spin" />
          ) : (
            <ICONS.Search className="size-5" />
          )}
        </ButtonUI>
        <ButtonUI
          disabled={isPending}
          type="button"
          color="secondary"
          className="!w-fit lg:!h-fit !px-3 !py-2.5 !min-w-fit"
          onClick={() => getComments({ reset: true })}
        >
          <ICONS.Refresh
            className={cn("size-5", isPending && "animate-spin")}
          />
        </ButtonUI>
      </div>
      {isPending && (
        <div className="flex items-center justify-center min-h-[300px] gap-2 border border-gray-300 rounded-sm">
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
            <div className="flex items-center justify-center min-h-[260px] gap-2 border border-gray-300 rounded-sm">
              نظری یافت نشد
            </div>
          )}

          {/* <PaginationUI
            className="sticky"
            searchParams={false}
            onChange={(pn, ps) => getComments({ pn: pn + 1, ps })}
            pagination={comments?.pagination}
          /> */}
        </div>
      )}
      {isError && (
        <div className="flex items-center justify-center min-h-[300px]  gap-2 border border-gray-300 rounded-sm">
          <ICONS.ServerCrash className="size-5 text-rose-600" />
          مشکلی پیش آمده بعداً تلاش کنید.
        </div>
      )}
    </div>
  );
};

export default TaskCommnets;
