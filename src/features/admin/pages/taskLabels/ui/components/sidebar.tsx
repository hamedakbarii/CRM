import { useState } from "react";

import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { getTaskBoardSelectList } from "@/shared/services";

import { useTaskLabelsCtx } from "../context/hooks";

import { ILoadMoreParams } from "@/shared/constants/types";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

export const Sidebar = () => {
  const {
    states: { isLoading, name, taskBoard },
    actions: { setName, setTaskBoard },
    handlers: { getTaskLabelsList },
  } = useTaskLabelsCtx();

  const [taskBoardOptions, setTaskBoardOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadTaskBoardOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getTaskBoardSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskBoardOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  return (
    <SidebarFilter disabled={isLoading} onSearch={() => getTaskLabelsList({})}>
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={name}
        onChange={setName}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="بورد تسک"
        selectOption={taskBoardOptions}
        value={taskBoard}
        onChange={setTaskBoard}
        onLoadMore={loadTaskBoardOptions}
      />
    </SidebarFilter>
  );
};
