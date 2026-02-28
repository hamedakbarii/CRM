import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getUser, getUsers } from "../../services";

import { ICtxValue } from "./interface";
import { IGetUsersResponse } from "../../services/models/getUsers";
import { IGetUserResponse } from "../../services/models/getUser";

const UsersContext = createContext<ICtxValue | null>(null);

const UsersProvider = ({ children }: { children: React.ReactNode }) => {
  const [usersList, setUsersList] = useState<IGetUsersResponse | null>(null);
  const [user, setUser] = useState<IGetUserResponse | null>(null);
  const [selectedUser, setSelectedUser] = useState<
    IGetUsersResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const { isPending: isGetUsersListLoading, onSubmit: getUsersList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setEmail("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedUser(null);

        const { data } = await getUsers(
          {
            Name: !reset ? (name ? name : undefined) : undefined,
            Email: !reset ? (email ? email : undefined) : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setUsersList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_Users_LIST", error)
    );

  const { isPending: isGetUserLoading, onSubmit: getUserById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getUser(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setUser(data);
      },
      (error) => console.log("ERROR_IN_GETTING_User", error)
    );

  const isLoading = isGetUsersListLoading || isGetUserLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      usersList,
      user,
      selectedUser,
      pageNumber,
      pageSize,
      name,
      email,
    },
    actions: {
      setUser,
      setSelectedUser,
      setPageNumber,
      setPageSize,
      setName,
      setEmail,
    },
    handlers: {
      getUsersList,
      getUserById,
    },
  };

  return <UsersContext value={values}>{children}</UsersContext>;
};

export { UsersContext, UsersProvider };
