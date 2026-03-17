import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getGroup, getGroups } from "../../services";

import { ICtxValue } from "./interface";
import { IGetGroupsResponse } from "../../services/models/getGroups";
import { IGetGroupResponse } from "../../services/models/getGroup";

const GroupsContext = createContext<ICtxValue | null>(null);

const GroupsProvider = ({ children }: { children: React.ReactNode }) => {
  const [groupsList, setGroupsList] = useState<IGetGroupsResponse | null>(null);
  const [group, setGroup] = useState<IGetGroupResponse | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<
    IGetGroupsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  const { isPending: isGetGroupsListLoading, onSubmit: getGroupsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedGroup(null);

        const { data } = await getGroups(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setGroupsList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_GROUPS_LIST", error)
    );

  const { isPending: isGetGroupByIdLoading, onSubmit: getGroupById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getGroup(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setGroup(data);
      },
      (error) => console.log("ERROR_IN_GETTING_GROUP", error)
    );

  const isLoading = isGetGroupsListLoading || isGetGroupByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      groupsList,
      group,
      selectedGroup,
      pageNumber,
      pageSize,
      name,
    },
    actions: {
      setGroup,
      setSelectedGroup,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getGroupsList,
      getGroupById,
    },
  };

  return <GroupsContext value={values}>{children}</GroupsContext>;
};

export { GroupsContext, GroupsProvider };
