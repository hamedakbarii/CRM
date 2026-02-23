import { MouseEvent, useEffect, useState } from "react";
import { Avatar, Menu, MenuItem, Tooltip } from "@mui/material";
import Box from "@mui/material/Box";

import { logout } from "@/store/user";
import { useAppSelector } from "@/hooks/useAppSelector";
import { useAppDispatch } from "@/hooks/useAppDispatch";

import { ICONS } from "@/constants/icons";

const ProfileSection = () => {
  const { userInfo, userType } = useAppSelector((s) => s.user);
  const dispatch = useAppDispatch();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleLogoutClick = () => {
    if (!userType) return;

    dispatch(logout());
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "q" || e.key === "Q")) {
        handleLogoutClick();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <Box className="flex justify-between items-center md:justify-end gap-5">
        <Box
          className="flex flex-row-reverse gap-2 rounded-xl"
          onClick={handleClick}
        >
          {userInfo ? (
            <Avatar
              src={`data:image/png;base64,${userInfo?.picture}`}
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
              src={`data:image/png;base64,${userInfo?.picture}`}
              className="w-16 h-16 rounded-full"
            />
            <small>{userInfo?.name}</small>
          </div>
        ) : (
          <ICONS.User />
        )}

        <Tooltip title="Alt+Q">
          <MenuItem
            onClick={handleLogoutClick}
            className="!w-full flex justify-between gap-2"
          >
            <ICONS.LogOut className="size-4" />
            <p className="text-sm">خروج</p>
          </MenuItem>
        </Tooltip>
      </Menu>
    </>
  );
};

export default ProfileSection;
