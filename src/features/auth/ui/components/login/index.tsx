  import { useState } from "react";
  import { Stack } from "@mui/material";

  import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

  import { WorkPlaceModal } from "@/shared/ui/workPlaceModal";
  import { getActivityByReminder } from "@/shared/services";
  import { ILoginResponse } from "@/features/auth/services/models/login";
  import { User } from "@/shared/constants/enums";
  import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
  import { setUserTenants } from "@/app/store/user";

  import { LoginForm } from "./loginForm";
  import ShowAllTenantsModal from "../showAllTenantsModal";

  export const LoginSection = () => {
    const dispatch = useAppDispatch();
    const [openWorkPlace, setOpenWorkPlace] = useState(false);
    const [tenants, setTenants] = useState<ILoginResponse["tenants"]>([]);
    const [roles, setRoles] = useState<ILoginResponse["roles"]>([]);
    const [isShowAllTenantsModal, setIsShowAllTenantsModal] = useState(false);

    const handleClose = () => {
      setOpenWorkPlace(false);
      setRoles([]);
      setTenants([]);
    };

    return (
      <Stack className="relative size-full space-y-2 p-4 flex items-center justify-center">
        <img
          src="/images/logo-white-bg.jpg"
          alt="logo"
          width={150}
          height={150}
          className="object-fill mb-10"
        />
        <LoginForm
          onSuccess={(loginData) => {
            const isEmployee = loginData.roles?.some(
              (role) => role.key === User.Employee,
            );

            const isSuperAdmin = loginData.roles?.some(
              (role) => role.key === User.SuperAdmin,
            );

            if (isSuperAdmin) {
              setIsShowAllTenantsModal(true);
              return;
            }

            const availableTenants = isEmployee ? loginData.tenants : [];

            setTenants(availableTenants);
            dispatch(setUserTenants(availableTenants));
            setRoles(loginData.roles ?? []);
            setOpenWorkPlace(true);
          }}
        />
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[0.9rem]">
          {`نسخه : ${toPersianDigits(import.meta.env.VITE_REACT_APP_VERSION)}`}
        </span>

        {openWorkPlace && (
          <WorkPlaceModal
            tenants={tenants}
            roles={roles}
            onAfterSubmit={getActivityByReminder}
            onClose={handleClose}
          />
        )}

        {isShowAllTenantsModal && (
          <ShowAllTenantsModal onClose={() => setIsShowAllTenantsModal(false)} />
        )}
      </Stack>
    );
  };
