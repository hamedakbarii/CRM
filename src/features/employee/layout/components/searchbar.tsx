import { useEffect, useEffectEvent, useState } from "react";

import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { setSearchTerm } from "@/app/store/data";

import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

export const Searchbar = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();
  const { searchTerm } = useAppSelector((s) => s.data);
  const dispatch = useAppDispatch();

  const [name, setName] = useState("");

  const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    dispatch(setSearchTerm(name));
    onNavigate({
      title: AdminRoutesLabel[AdminRoutes.Customers],
      path: AdminRoutes.Customers,
    });
  };

  const updateName = useEffectEvent((name) => {
    setName(name);
  });

  useEffect(() => {
    if (!searchTerm) updateName(searchTerm);
  }, [searchTerm]);

  return (
    <form
      onSubmit={onSubmit}
      className="hidden sm:flex items-center gap-1.5 bg-gray-100 rounded-sm p-2 w-full max-w-xl"
    >
      <TextFieldUI
        fullWidth
        label="نام مشتری"
        value={name}
        onChange={setName}
      />

      <ButtonUI
        type="submit"
        className="!py-2 !min-w-fit !h-full"
        color="inherit"
        endIcon={<ICONS.Search className="size-4.5" />}
      >
        جستجو
      </ButtonUI>
    </form>
  );
};
