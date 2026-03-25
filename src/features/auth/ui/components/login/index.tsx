import { useState } from "react";
import { Stack } from "@mui/material";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { WorkPlaceModal } from "@/shared/ui/workPlaceModal";

import { LoginForm } from "./loginForm";

export const LoginSection = () => {
  const [openWorkPlace, setOpenWorkPlace] = useState(false);

  const handleClose = () => {
    setOpenWorkPlace(false);
  };

  return (
    <Stack className="relative size-full space-y-2 p-4 flex items-center justify-center">
      <img
        src="/images/logo-white-bg.jpg"
        alt="logo"
        width={150}
        height={150}
        className="object-fill -translate-y-7"
      />
      <LoginForm onSuccess={() => setOpenWorkPlace(true)} />
      <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[0.9rem]">
        {`نسخه : ${toPersianDigits(import.meta.env.VITE_REACT_APP_VERSION)}`}
      </span>

      {openWorkPlace && <WorkPlaceModal onClose={handleClose} />}
    </Stack>
  );
};
