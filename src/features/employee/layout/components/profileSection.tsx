import { MouseEvent, useCallback, useEffect, useState } from "react";
import { Avatar, Menu, MenuItem, Tooltip } from "@mui/material";
import Box from "@mui/material/Box";

import { logout } from "@/app/store/user";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";

import { ICONS } from "@/shared/constants/icons";
import { WorkPlaceModal } from "@/shared/ui/workPlaceModal";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { EmployeeRoutes } from "@/app/routes/privateRoutes/employee/types";
import ChangePasswordModal from "./changePasswordModal";

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

const ProfileSection = () => {
  const {
    handlers: { clearTab },
  } = useTabCtx();
  const { userInfo, userType } = useAppSelector((s) => s.user);
  const dispatch = useAppDispatch();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openWorkPlace, setOpenWorkPlace] = useState(false);
  const [isShowChangePasswordModal, setIsShowChangePasswordModal] =
    useState(false);
  const open = Boolean(anchorEl);

  const handleLogoutClick = useCallback(() => {
    if (!userType) return;

    dispatch(logout());
  }, [dispatch, userType]);

  const handleChangeWorkplaceClick = useCallback(() => {
    setOpenWorkPlace(true);
  }, []);

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "q" || e.key === "Q")) {
        return handleLogoutClick();
      }
      if (e.altKey && (e.key === "o" || e.key === "O")) {
        return handleChangeWorkplaceClick();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleLogoutClick, handleChangeWorkplaceClick]);

  return (
    <>
      <Box className="flex justify-between items-center md:justify-start gap-5">
        <Box
          className="flex flex-row-reverse gap-2 rounded-xl"
          onClick={handleClick}
        >
          {userInfo ? (
            <Avatar
              src={userInfo?.picture ? BASE_URL + userInfo?.picture : "/"}
              onClick={handleClick}
              style={{ cursor: "pointer" }}
              className="hover:!shadow-xl duration-500"
            />
          ) : (
            <ICONS.Loader />
          )}
        </Box>
        {/* <ProfileMenu /> */}
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            className: "!min-w-[200px]",
          },
        }}
      >
        {userInfo ? (
          <div className="flex flex-col items-center gap-2">
            <Avatar
              src={userInfo?.picture ? BASE_URL + userInfo?.picture : "/"}
              className="w-16 h-16 rounded-full"
            />
            <small>{userInfo?.name}</small>
          </div>
        ) : (
          <ICONS.User />
        )}

        <hr className="mb-2 text-gray-200/80" />

        <Tooltip title="Alt+O">
          <MenuItem
            onClick={handleChangeWorkplaceClick}
            className="!w-full flex justify-between gap-2"
          >
            <ICONS.WorkPlace className="size-5" />
            <p className="text-sm">تغییر نقش</p>
          </MenuItem>
        </Tooltip>

        <hr className="mb-2 text-gray-200/80" />

        <MenuItem
          onClick={() => {
            setIsShowChangePasswordModal(true);
          }}
          className="!w-full flex justify-between gap-2"
        >
          <ICONS.Key className="size-5" />
          <p className="text-sm">تغییر رمز عبور</p>
        </MenuItem>

        <hr className="my-2 text-gray-200/80" />

        <Tooltip title="Alt+Q">
          <MenuItem
            onClick={handleLogoutClick}
            className="!w-full flex justify-between gap-2"
          >
            <ICONS.LogOut className="size-5" />
            <p className="text-sm">خروج</p>
          </MenuItem>
        </Tooltip>
      </Menu>

      {isShowChangePasswordModal && (
        <ChangePasswordModal
          onClose={() => setIsShowChangePasswordModal(false)}
        />
      )}

      {openWorkPlace && (
        <WorkPlaceModal
          userType={userType}
          onClose={() => setOpenWorkPlace(false)}
          onAfterSubmit={() => clearTab(EmployeeRoutes.Home)}
        />
      )}
    </>
  );
};

export default ProfileSection;
