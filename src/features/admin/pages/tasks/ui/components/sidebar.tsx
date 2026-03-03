import { Stack } from "@mui/material";
import { useState } from "react";

import { getTaskBoards } from "../../../taskBoards/services";

import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";

import { useTasksCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
import { ILoadMoreParams } from "@/shared/constants/types";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";

export const Sidebar = () => {
  const {
    states: { isLoading, name, taskBoard },
    actions: { setName, setTaskBoard },
    handlers: { getTasksList },
  } = useTasksCtx();

  const [taskBoardOptions, setTaskBoardOptions] = useState<
    ICustomAutoCompleteOptions<string, number>[]
  >([]);

  const loadTaskBoardOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    // TODO: use the SelectList API
    const { data } = await getTaskBoards(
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
    <Stack className="!space-y-3">
      <TextFieldUI
        disabled={isLoading}
        label="عنوان تسک"
        value={name}
        onChange={setName}
      />
      <AutocompleteCustom
        disabled={isLoading}
        label="تسک بورد"
        selectOption={taskBoardOptions}
        value={taskBoard}
        onChange={setTaskBoard}
        onLoadMore={loadTaskBoardOptions}
      />

      <ButtonUI
        disabled={isLoading}
        onClick={() => getTasksList({})}
        className="!py-2 !sticky bottom-0 z-10"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </Stack>
  );
};
