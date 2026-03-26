import { MouseEvent, ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import {
  AppBar,
  Box,
  IconButton,
  Menu,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { matchRoutes, NavLink, useLocation } from "react-router-dom";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
} from "@dnd-kit/sortable";
import { restrictToParentElement } from "@dnd-kit/modifiers";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useClickOutside } from "@/shared/hooks/useClickOutside";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";

import { TooltipUI } from "@/shared/ui/tooltipUI";

import UrlTab from "./components/urlTab";
import BasicMenuItem from "./components/basicMenuItem";
import { menuItems } from "./components/menuItems";
import ProfileSection from "./components/profileSection";
import Shortcuts from "./components/shortcuts";

import { ICONS } from "@/shared/constants/icons";
import { ITabItems } from "./types";
import { IBasicMenu, IBasicSubMenu } from "./types";
import { employeeRoutes } from "@/app/routes/privateRoutes/employee";
import { localStoragesName } from "@/shared/constants/enums";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { Searchbar } from "./components/searchbar";
import { getUserDetail, getUserNotification } from "@/shared/services";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { connection, startConnection, registerUser } from './signalRService';


interface ICachedView {
  path: string;
  element: ReactNode;
}

type Notification = {
  title: string;
  message: string;
};


function EmployeeLayout() {
  const location = useLocation();
  const {
    states: { tabItems },
    actions: { setTabItems },
    handlers: { onNavigate, onCloseTab },
  } = useTabCtx();

  const sensors = useSensors(useSensor(PointerSensor));
  const { userInfo, userType } = useAppSelector((s) => s.user);

  const [cache, setCache] = useState<ICachedView[]>([]);
  const [activeMenu, setActiveMenu] = useState<IBasicMenu | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = tabItems.findIndex((i) => i.path === active.id);
      const newIndex = tabItems.findIndex((i) => i.path === over?.id);
      const newItems = arrayMove(tabItems, oldIndex, newIndex);

      setTabItems(newItems);
    }
  };

  const handleBeforeNavigate = (item: IBasicSubMenu) => {
    if (!item.path) return;

    onNavigate({
      title: item.subTitle,
      path: item.path,
    });
  };

  const handleTabClose = (tab: ITabItems) => {
    setCache((prev) => prev.filter((c) => c.path !== `/${tab.path}`));
    onCloseTab(tab.path);
  };

  const handleMenuClick = (item: IBasicMenu) => {
    if (item.path)
      onNavigate({
        title: item.title,
        path: item.path,
      });
    // setActiveMenu(item);
  };

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [translateX, setTranslateX] = useState(0);
  const [maxPos, setMaxPos] = useState(0);
  const prevLength = useRef(tabItems.length);

  const STEP = 200;

  useEffect(() => {
    if (!viewportRef.current || !trackRef.current) return;

    const viewportWidth = viewportRef.current.offsetWidth;
    const totalWidth = trackRef.current.scrollWidth;
    const maxPositive = Math.max(0, totalWidth - viewportWidth);

    setTranslateX((prev) => Math.min(maxPositive, Math.max(0, prev)));
    setMaxPos(maxPositive);
  }, [tabItems.length]);

  const handleNext = () => {
    setTranslateX((prev) => Math.min(prev + STEP, maxPos));
  };

  const handleBack = () => {
    setTranslateX((prev) => Math.max(prev - STEP, 0));
  };

  const updateCache = useEffectEvent((pathname: string) => {
    const routes = employeeRoutes[0].children!;
    const matches = matchRoutes(routes, { pathname });

    if (!matches) return;

    const route = matches[matches.length - 1].route;

    setCache((prev) => {
      if (prev.some((c) => c.path === pathname)) {
        return prev;
      }

      return [...prev, { path: pathname, element: route.element }];
    });

    if (!tabItems.length) {
      setTabItems([
        {
          path: EmployeeRoutes.Home,
          title: EmployeeRoutesLabel[EmployeeRoutes.Home],
        },
      ]);
    }
  });

  const disabledNext = translateX >= maxPos;
  const disabledBack = translateX <= 0;

  useEffect(() => {
    if (!viewportRef.current || !trackRef.current) return;

    const viewportWidth = viewportRef.current.offsetWidth;
    const totalWidth = trackRef.current.scrollWidth;
    const maxPositive = Math.max(0, totalWidth - viewportWidth);

    setMaxPos(maxPositive);

    if (tabItems.length > prevLength.current && totalWidth > viewportWidth) {
      setTranslateX(maxPositive);
    }

    prevLength.current = tabItems.length;
  }, [tabItems]);

  useEffect(() => {
    document.title = "نرم افزار مدیریت مشتری ( پنل مدیریت )";
  }, []);

  useEffect(() => {
    localStorageUtils.setItem(localStoragesName.navigationTabsKey, tabItems);
  }, [tabItems]);

  useEffect(() => {
    updateCache(location.pathname);
  }, [location.pathname]);

  useClickOutside(wrapperRef, () => setActiveMenu(null));

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const [userId, setUserId] = useState<any>()
  const [notifCount, setNotifCount] = useState<any>()

  const user = getUserDetail();
  useEffect(() => {
    user.then(item => {
      setUserId(item?.data?.userId)
      console.log('userId ==> ', userId)
    })
  }, [user])

  useEffect(() => {
    const getNotif = getUserNotification(userId)
    getNotif.then(notif => {
      // console.log('notifs ==>', notif?.data?.list)
      setNotifCount(notif?.data?.list)
    })
  }, [])


  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    console.log('notifications (signalR) ==>', notifications);

  }, [notifications])

  useEffect(() => {

    startConnection().then(isConnected => {
      if (isConnected) {
        registerUser(userId.toString());
      }
    });

    const handler = (notification: any) => {
      console.log("New Notification Received:", notification);
      setNotifications(prev => [notification, ...prev]);
      setNotifCount(prev => [notification, ...prev]);
    };

    connection.on("ReceiveNotification", handler);

    return () => {
      connection.off("ReceiveNotification");
    };

  }, [userId]);


  return (
    <Box sx={{ display: "flex" }}>
      <AppBar
        position="fixed"
        className="!bg-primary-dark"
        color="default"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer - 1,
          boxShadow: "none",
        }}
      >
        <Toolbar className="flex justify-between items-center py-4">
          <NavLink to={"/"} className="!mr-9">
            <img
              src={"/images/logo-no-bg.png"}
              alt="logo"
              width={180}
              className="ml-4"
            />
          </NavLink>

          <Typography
            className="hidden mobile:block !mr-6 !text-sm"
            component="h5"
            variant="subtitle1"
            color="inherit"
            noWrap
            sx={{ flexGrow: 1 }}
          >
            پنل کارمند / {userInfo?.name}
          </Typography>

          <div className="flex w-full justify-center items-center">
            <Shortcuts />
            <Searchbar />
          </div>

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
            <div className="p-4 w-87.5">
              {notifCount?.map((item) => (
                <div className="flex items-center p-1 gap-1">
                  <div className="bg-primary w-full flex p-2 shadow-2xl text-green-800 rounded-sm">
                    <span>{item.id}-</span>
                    <p>{item.title}</p>
                  </div>
                </div>
              ))}

            </div>
          </Menu>

          <div className="flex items-center gap-2">
            <div className="bg-white p-2.5 rounded-full cursor-pointer relative" onClick={(e) => {
              handleClick(e)
            }}>
              <ICONS.Notification className="size-5 text-green-600" />
              {notifCount?.length > 1 ? <BadgeUI
                className="absolute -top-3 -right-3 rounded-full size-7 flex items-center justify-center"
                label={notifCount?.length}
                varriant={"error"}
              /> : ''
              }

            </div>
            <ProfileSection />
          </div>

        </Toolbar>

        <Stack>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToParentElement]}
          >
            <SortableContext
              items={tabItems.map((i) => i.path)}
              strategy={horizontalListSortingStrategy}
            >
              <div className="px-[29px] bg-transparent">
                <div className="px-[30px] relative w-full bg-transparent">
                  <div ref={viewportRef} className="bg-primary overflow-hidden">
                    <div
                      className="transition-transform duration-300 ease-in"
                      style={{
                        transform: `translateX(${translateX}px)`,
                      }}
                    >
                      <div
                        ref={trackRef}
                        className="w-max flex items-center gap-1"
                      >
                        <Stack
                          direction={"row"}
                          alignItems={"center"}
                          spacing={1}
                          className={`min-w-[70px] w-fit h-[30px] rounded-t-[3px] transition-colors duration-200 ${location.pathname === "/"
                            ? "border border-b-0 border-slate-50 bg-[#fefefe] text-primary"
                            : "bg-primary/70 hover:bg-primary text-slate-50 border-primary"
                            } `}
                        >
                          <NavLink
                            to="/"
                            className={`!shadow-none !text-[0.7rem] w-full px-7 text-center whitespace-nowrap cursor-pointer ${location.pathname === "/"
                              ? "!text-primary"
                              : "!text-slate-50"
                              }`}
                            draggable={false}
                            onDragStart={(e) => e.preventDefault()}
                          >
                            {EmployeeRoutesLabel[EmployeeRoutes.Home]}
                          </NavLink>
                        </Stack>

                        {tabItems.slice(1).map((tab) => (
                          <UrlTab
                            key={tab.path}
                            tab={tab}
                            onClose={handleTabClose}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleNext}
                    disabled={disabledNext}
                    className={`absolute left-[2px] top-1/2 -translate-y-1/2 p-[2px] rounded-sm z-10 hover:text-gray-50 text-gray-50/50 transition-colors duration-100 ease-in ${disabledNext ? "opacity-40 cursor-not-allowed" : ""
                      }`}
                    type="button"
                    aria-label="Scroll right"
                  >
                    <ICONS.ChevronLeft />
                  </button>

                  <button
                    onClick={handleBack}
                    disabled={disabledBack}
                    className={`absolute right-[2px] top-1/2 -translate-y-1/2 p-[2px] rounded-sm z-10 hover:text-gray-50 text-gray-50/50 transition-colors duration-100 ease-in ${disabledBack ? "opacity-40 cursor-not-allowed" : ""
                      }`}
                    type="button"
                    aria-label="Scroll left"
                  >
                    <ICONS.ChevronLeft className="rotate-180" />
                  </button>
                </div>
              </div>
            </SortableContext>
          </DndContext>
        </Stack>
      </AppBar>

      {/* menu */}

      <Stack
        ref={wrapperRef}
        justifyContent={"center"}
        className="relative align-middle h-[calc(100dvh-94px)] !w-[60px] mt-[94px] bg-[#343d46] transition-all ease-linear duration-300"
      >
        {menuItems
          .filter((x) => x.show)
          .map((item, index) => (
            <TooltipUI
              title={item.title}
              placement="left"
              key={`${item.id}-${index}`}
            >
              <IconButton
                className={cn(
                  "!text-gray-300 hover:!bg-primary/80 hover:!text-gray-50 !w-[50px] !h-[50px] !mx-auto",
                  activeMenu?.id === item.id && "!bg-primary !text-gray-50",
                )}
                size="small"
                onClick={() => handleMenuClick(item)}
              >
                {item.icon}
              </IconButton>
            </TooltipUI>
          ))}

        <Stack
          className={cn(
            "absolute top-0 left-0 bottom-0 z-100 w-50 h-full pt-6 px-4 bg-[#3c454f] opacity-95 rounded-l-md -translate-x-50 origin-right transition-all ease-linear duration-300",
            activeMenu ? "scale-x-100" : "scale-x-0",
          )}
          spacing={2}
        >
          <Stack className="pb-2 border-b-2 border-slate-800">
            <span className="p-1 text-slate-100 text-[0.9rem]">
              {activeMenu?.title}
            </span>
          </Stack>

          <Stack className="h-full overflow-y-auto scrollbar-none gap-1">
            {activeMenu?.submenu
              ?.filter((x) => x.show)
              ?.map((item, index) => (
                <BasicMenuItem
                  key={`${item.id}-${index}`}
                  item={item}
                  beforeNavigate={() => handleBeforeNavigate(item)}
                />
              ))}
          </Stack>

          <button
            // onClick={handleVersionClick}
            className="w-full p-1 flex justify-center !mt-auto border-t-2 border-slate-800 text-slate-200  text-[0.9rem]"
          >
            {`نسخه: ${toPersianDigits(import.meta.env.VITE_REACT_APP_VERSION)}`}
          </button>
        </Stack>
      </Stack>

      <Box
        component="main"
        sx={{
          backgroundColor: (theme) =>
            theme.palette.mode === "light" ? "#fff" : theme.palette.grey[900],
          flexGrow: 1,
          marginTop: "102px",
          height: "calc(100dvh - 102px)",
          overflow: "auto",
          position: "relative",
          width: "calc(100% - 60px)",
          boxShadow: "none !important",
        }}
      >
        {cache.map(({ path, element }) => (
          <Stack
            key={`${userType}-${path}-${location.pathname}`}
            style={{
              display: path === location.pathname ? "flex" : "none",
              height: "100%",
              overflow: "hidden",
            }}
          >
            {element}
          </Stack>
        ))}
      </Box>
    </Box>
  );
}

export default EmployeeLayout;
