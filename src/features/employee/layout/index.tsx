import {
  MouseEvent,
  ReactNode,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import {
  AppBar,
  Box,
  IconButton,
  Menu,
  Pagination,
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
import { BadgeUI } from "@/shared/ui/badgeUI";
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import { getUserDetail, getUserNotificationById } from "@/shared/services";
import moment from "jalali-moment";
import { EditCustomerActivity } from "@/shared/modules/customerActivities/ui/components/editCustomerActivity";
import { useCustomerActivitiesCtx } from "@/shared/modules/customerActivities/ui/context/hooks";

interface ICachedView {
  path: string;
  element: ReactNode;
}

interface Notification {
  id?: number;
  title: string;
  description?: string;
  createDate: string;
  isSeen: boolean;
  customId: number;
  type: number;
}

interface ApiResponse {
  data: {
    list: Notification[];
    pagination: {
      pageNumber: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
    };
    extraData: {
      unSeenCount: number;
    };
  };
}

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
  // /////////////////////////////////////////////////////////////////////////////////////////////
  // ---------------------------- *************** -----------------------------------------------
  // ////////////////////////////////////////////////////////////////////////////////////////////

  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [userId, setUserId] = useState<number | undefined>(1073);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const connectionRef = useRef<HubConnection | null>(null);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(50);
  const [totalCount, setTotalCount] = useState<number>(1);
  const [unSeenCount, setUnSeenCount] = useState<number>(1);

  const [notifId, setNotifId] = useState<number>();
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const {
    handlers: { getCustomerActivityById },
  } = useCustomerActivitiesCtx();

  const notifOnClickHandler = async (notif) => {
    setNotifId(notif.customId);
    try {
      const notificationDetails = await getUserNotificationById(notif.id);
      setIsEditModalOpen(true);
      loadNotifications(currentPage);
      console.log("Notification details:", notificationDetails);
    } catch (error) {
      console.error("Error fetching notification:", error);
    }
  };

  // set userId
  useEffect(() => {
    getUserDetail().then((result) => {
      setUserId(result?.data?.userId);
    });
  }, []);

  const BASE_URL_API = import.meta.env.VITE_REACT_APP_API_BASE_URL;

  const loadNotifications = useCallback(
    async (page: number): Promise<void> => {
      try {
        const response = await fetch(
          `${BASE_URL_API}V1/UserNotification?userId=${userId}&pageNumber=${page}&pageSize=${pageSize}`
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result: ApiResponse = await response.json();
        console.log(result.data);

        setNotifications(result.data.list || []);
        setCurrentPage(result.data.pagination.pageNumber);
        setTotalPages(result.data?.pagination.totalPages);
        setPageSize(result.data.pagination.pageSize);
        setTotalCount(result.data.pagination.totalCount);
        setUnSeenCount(result.data.extraData.unSeenCount);
      } catch (err: unknown) {
        const error = err as Error;
        console.log(`❌ خطا لود: ${error.message}`);
      }
    },
    [userId, pageSize, setNotifications]
  );

  const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

  // connect to signalR
  const connect = useCallback(async (): Promise<void> => {
    if (!userId) {
      return;
    }

    try {
      const newConnection = new HubConnectionBuilder()
        .withUrl(`${BASE_URL}userNotificationHub`, {
          withCredentials: false,
        })
        .configureLogging(LogLevel.Information)
        .build();

      newConnection.on("ReceiveNotification", (notification: Notification) => {
        setNotifications((prev) => {
          const exists = prev.some((n) => n.id === notification.id);
          if (exists) {
            return prev;
          }
          setTotalCount((prev) => prev + 1);
          return [notification, ...prev];
        });

        const audio = new Audio(
          "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBj+a2/LDciUFLIHO8tiJNwgZaLvt559N"
        );
        audio.play().catch(() => { });
      });

      await newConnection.start();
      await newConnection.invoke("RegisterUser", userId.toString());

      connectionRef.current = newConnection;
      setIsConnected(true);
      await loadNotifications(currentPage);
    } catch (err: unknown) {
      const error = err as Error;
      console.log(`خطا اتصال: ${error.message}`);
    }
  }, [userId, loadNotifications, setTotalCount]);

  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      loadNotifications(currentPage);
    }, 30000);

    return () => clearInterval(interval);
  }, [isConnected, loadNotifications]);

  useEffect(() => {
    loadNotifications(currentPage);
  }, [loadNotifications]);

  useEffect(() => {
    connect();
  }, [totalCount]);

  useEffect(() => {
    const fetchActivity = async () => {
      if (notifId) {
        try {
          getCustomerActivityById(notifId);
          setIsEditModalOpen(true);
        } catch (error) {
          console.error("خطا در دریافت اطلاعات فعالیت:", error);
        }
      }
    };
    fetchActivity();
  }, [notifId]);

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar
        position="fixed"
        className="bg-primary-dark!"
        color="default"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer - 1,
          boxShadow: "none",
        }}
      >
        <Toolbar className="flex justify-between items-center py-4">
          <NavLink to={"/"} className="mr-9!">
            <img
              src={"/images/logo-no-bg.png"}
              alt="logo"
              width={180}
              className="ml-4"
            />
          </NavLink>

          <Typography
            className="hidden mobile:block mr-6! text-sm!"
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
            <div className="w-96 flex flex-col items-center justify-center gap-4 p-2">
              {/* Notifications */}
              <div className="max-h-96 overflow-auto w-full">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                    {isConnected
                      ? "اعلان جدیدی ندارید"
                      : "در حال بارگذاری اعلان‌ها..."}
                  </div>
                ) : (
                  notifications.map((notif, index) => (
                    <div
                      onClick={() => notifOnClickHandler(notif)}
                      key={notif.id ?? index}
                      role="alert"
                      aria-label={`اعلان: ${notif.title}`}
                      className={`
          transition-all duration-300 rounded-md border shadow-sm my-2
          ${!notif.isSeen ? "bg-primary/10 border-primary" : "bg-white"}
          ${index === 0 ? "animate-fade-in" : ""}
        `}
                    >
                      <div className="flex items-center justify-between gap-2 cursor-pointer hover:bg-primary/20 p-2 rounded-md transition-all duration-300">
                        <div className="flex items-center gap-1">
                          {notif.type === 0 ? <ICONS.Admin size={17} color="blue" /> : <ICONS.Call size={15} color="green" />}
                          <span className="font-medium">{notif.title}</span>
                        </div>
                        <span className="text-xs text-gray-400">
                          ({moment(notif.createDate).format("jYYYY/jMM/jDD")})
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={(_e, value) => loadNotifications(value)}
                color="primary"
                shape="rounded"
              />
            </div>
          </Menu>

          {/* Notifications Icon & Badge */}
          <div className="flex items-center gap-2">
            <div
              className="bg-white p-2.5 rounded-full cursor-pointer relative"
              onClick={(e) => {
                handleClick(e);
              }}
            >
              <ICONS.Notification className="size-5 text-green-600" />
              {unSeenCount > 0 && (
                <BadgeUI
                  label={<span className="text-xs">{unSeenCount}</span>}
                  varriant="red"
                  className="absolute -top-3 -right-3 rounded-full size-7 flex justify-center items-center"
                />
              )}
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
              <div className="px-7.25 bg-transparent">
                <div className="px-7.5 relative w-full bg-transparent">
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
                          className={`min-w-17.5 w-fit h-7.5 rounded-t-[3px] transition-colors duration-200 ${location.pathname === "/"
                            ? "border border-b-0 border-slate-50 bg-[#fefefe] text-primary"
                            : "bg-primary/70 hover:bg-primary text-slate-50 border-primary"
                            } `}
                        >
                          <NavLink
                            to="/"
                            className={`shadow-none! text-[0.7rem]! w-full px-7 text-center whitespace-nowrap cursor-pointer !text-black`}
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
                    className={`absolute left-0.5 top-1/2 -translate-y-1/2 p-0.5 rounded-sm z-10 hover:text-gray-50 text-gray-50/50 transition-colors duration-100 ease-in ${disabledNext ? "opacity-40 cursor-not-allowed" : ""
                      }`}
                    type="button"
                    aria-label="Scroll right"
                  >
                    <ICONS.ChevronLeft />
                  </button>

                  <button
                    onClick={handleBack}
                    disabled={disabledBack}
                    className={`absolute right-0.5 top-1/2 -translate-y-1/2 p-0.5 rounded-sm z-10 hover:text-gray-50 text-gray-50/50 transition-colors duration-100 ease-in ${disabledBack ? "opacity-40 cursor-not-allowed" : ""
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
        className="relative align-middle h-[calc(100dvh-94px)] w-14.75 mt-23.5 bg-[#343d46] transition-all ease-linear duration-300"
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
                  "text-gray-300! hover:bg-primary/80! hover:text-gray-50! w-12.5! h-12.5! mx-auto!",
                  activeMenu?.id === item.id && "bg-primary! text-gray-50!"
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
            activeMenu ? "scale-x-100" : "scale-x-0"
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
            className="w-full p-1 flex justify-center mt-auto! border-t-2 border-slate-800 text-slate-200  text-[0.9rem]"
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

      {isEditModalOpen && (
        <EditCustomerActivity
          onClose={() => {
            setIsEditModalOpen(false);
            setNotifId(undefined);
          }}
          employeeId={userInfo?.employeeId ?? undefined}
        />
        
      )}
    </Box>
  );
}

export default EmployeeLayout;
