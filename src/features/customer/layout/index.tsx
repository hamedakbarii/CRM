import { ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import {
  AppBar,
  Box,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  matchRoutes,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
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

import { ICONS } from "@/shared/constants/icons";
import { ITabItems } from "./components/urlTab";
import { IBasicMenu, IBasicSubMenu } from "./types";
import { customerRoutes } from "@/app/routes/privateRoutes/customer";
import { localStoragesName } from "@/shared/constants/enums";
import {
  CustomerRoutes,
  CustomerRoutesLabel,
} from "@/app/routes/privateRoutes/customer/types";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

interface ICachedView {
  path: string;
  element: ReactNode;
}

function CustomerLayout() {
  const {
    states: { tabItems },
    actions: { setTabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const location = useLocation();
  const navigate = useNavigate();

  // const navigationTabs =
  //   (localStorageUtils.getItem(localStoragesName.navigationTabsKey) as
  //     | ITabItems[]
  //     | undefined) || [];

  const sensors = useSensors(useSensor(PointerSensor));
  const { userInfo } = useAppSelector((s) => s.user);

  // const [tabItems, setTabItems] = useState<ITabItems[]>(navigationTabs);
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
    if (item.path) {
      const isExist = tabItems.some((i) => i.path === item.path);

      if (isExist) return;

      setTabItems((prev) => [
        ...prev,
        {
          title: item.subTitle,
          path: item.path!,
        },
      ]);
    }
  };

  const handleTabClose = (tab: ITabItems) => {
    const closedTabIndex = tabItems.findIndex((item) => item.path === tab.path);
    const list = tabItems.filter((item) => item.path !== tab.path);
    const tabPath = tab.path.split("?")[0];

    setTabItems(list);

    setCache((prev) => prev.filter((c) => c.path !== tab.path));
    const isActive =
      location.pathname === tabPath ||
      location.pathname.startsWith(`${tabPath}/`);

    if (isActive) {
      const nextTab = list[closedTabIndex] ?? list[closedTabIndex - 1];

      if (nextTab) {
        navigate(
          nextTab.path.startsWith("/") ? nextTab.path : `/${nextTab.path}`,
        );
      } else {
        navigate("/");
      }
    }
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

  const updateCache = useEffectEvent((currentPath: string) => {
    const pathname = currentPath.split("?")[0];
    const routes = customerRoutes[0].children!;
    const matches = matchRoutes(routes, { pathname });

    if (!matches) return;

    const route = matches[matches.length - 1].route;

    setCache((prev) => {
      if (prev.some((c) => c.path === currentPath)) {
        return prev;
      }

      return [...prev, { path: currentPath, element: route.element }];
    });

    if (!tabItems.length) {
      const path = currentPath.slice(1);

      setTabItems([
        {
          path,
          title:
            menuItems.flatMap((x) => x.submenu).find((x) => x?.path === path)
              ?.subTitle ?? CustomerRoutesLabel[CustomerRoutes.Home],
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
    updateCache(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  useClickOutside(wrapperRef, () => setActiveMenu(null));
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
        <Toolbar className="flex flex-1 justify-between items-center">
          {/* <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={() => setShow(!show)}
            sx={{
              marginLeft: "0px",
            }}
          >
            {show ? (
              <ICONS.Close className="rotate-180 scale-125 bg-white" />
            ) : (
              <ICONS.Menu className="self-center" />
            )}
          </IconButton> */}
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

          <ProfileSection />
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
                          className={`min-w-[70px] w-fit h-[30px] rounded-t-[3px] transition-colors duration-200 ${
                            location.pathname === "/"
                              ? "border border-b-0 border-slate-600 bg-[#fefefe] text-slate-600"
                              : "bg-primary/70 hover:bg-primary text-slate-50 border-primary"
                          } `}
                        >
                          <NavLink
                            to="/"
                            className={`!shadow-none !text-[0.7rem] w-full px-7 text-center whitespace-nowrap cursor-pointer !text-black`}
                            draggable={false}
                            // onClick={() => sessionStorageUtils.removeItem(ACCOUNTING_DOCUMENT_ORIGINAL_LIST_KEY)}
                            onDragStart={(e) => e.preventDefault()}
                          >
                            {CustomerRoutesLabel[CustomerRoutes.Home]}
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
                    className={`absolute left-[2px] top-1/2 -translate-y-1/2 p-[2px] rounded-sm z-10 hover:text-gray-50 text-gray-50/50 transition-colors duration-100 ease-in ${
                      disabledNext ? "opacity-40 cursor-not-allowed" : ""
                    }`}
                    type="button"
                    aria-label="Scroll right"
                  >
                    <ICONS.ChevronLeft />
                  </button>

                  <button
                    onClick={handleBack}
                    disabled={disabledBack}
                    className={`absolute right-[2px] top-1/2 -translate-y-1/2 p-[2px] rounded-sm z-10 hover:text-gray-50 text-gray-50/50 transition-colors duration-100 ease-in ${
                      disabledBack ? "opacity-40 cursor-not-allowed" : ""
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
            "absolute top-0 left-0 bottom-0 z-[100] w-[200px] h-full pt-6 px-4 bg-[#3c454f] opacity-95 rounded-l-md -translate-x-[200px] origin-right transition-all ease-linear duration-300",
            activeMenu ? "scale-x-100" : "scale-x-0",
          )}
          spacing={2}
        >
          {/* <Stack className="items-center">
              <img src="/logo.png" alt="logo" width={140} className="!my-2" />
            </Stack> */}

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
      {/* 
        {matches && (
          <Drawer variant="permanent" open={matches} className=" fixed top-0 bottom-0 right-0 z-[100]">
            <Toolbar
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                px: [1],
              }}
            >
              {!isMinimize && (
                <div style={{ display: 'flex', flexGrow: 2, justifyContent: 'center' }}>
                  <NavLink to={'/'}>
                    <img src="/logo.png" alt="logo" width={75} className="!my-5" />
                  </NavLink>
                </div>
              )}
              <IconButton onClick={() => setIsMinimize(prev => !prev)}>
                {isMinimize ? <MenuIcon sx={{ color: 'white' }} /> : <MenuOpenIcon className="rotate-180" sx={{ color: 'white' }} />}
              </IconButton>
            </Toolbar>
            <Divider />

            <List sx={{ height: '100%', overflowY: 'auto', marginTop: '20px' }}>
              {menuItems
                .filter(x => x.show)
                .map(item =>
                  isMinimize ? (
                    <MinimizeMenuItem
                      key={item.id}
                      title={item.title}
                      icon={item.icon}
                      onClick={() => {
                        setIsMinimize(false)
                        setSelectedItem(item.id)
                      }}
                    />
                  ) : (
                    <BasicMenuItem
                      key={item.id}
                      icon={item.icon}
                      title={item.title}
                      menuItems={item.submenu!}
                      beforeNavigate={() => {
                        setOpen(!open)
                        setSelectedItem(item.id)
                        // setIsMinimize(true)
                      }}
                      selected={selectedItem === item.id}
                    />
                  ),
                )}
            </List>

            {!isMinimize && (
              <span onClick={handleVersionClick} className="p-1 mr-auto ml-auto  text-[0.9rem]">
                {`نسخه ${process.env.REACT_APP_VERSION}`}
              </span>
            )}
          </Drawer>
        )}
        {show && (
          <Drawer variant="permanent" open={show}>
            <Toolbar
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                px: [1],
              }}
            >
              <div style={{ display: 'flex', flexGrow: 2, justifyContent: 'center' }}>
                <NavLink to={'/'}>
                  <img src="/logo.png" alt="logo" width={75} className="!my-5 hidden" />
                </NavLink>
              </div>
              <IconButton onClick={() => setShow(false)}>
                <MenuOpenIcon className="rotate-180 scale-125 hidden" sx={{ color: 'white' }} />
              </IconButton>
            </Toolbar>
            <Divider />

            <List sx={{ height: '100vh', overflowY: 'auto', marginTop: '20px' }}>
              {menuItems.map(item => (
                <BasicMenuItem
                  icon={item.icon}
                  title={item.title}
                  menuItems={item.submenu!}
                  beforeNavigate={() => {
                    setOpen(!open)
                    setShow(false)
                  }}
                />
              ))}
            </List>

            <span onClick={handleVersionClick} className="p-1 mr-auto ml-auto  text-[0.9rem]">
              {`نسخه ${process.env.REACT_APP_VERSION}`}
            </span>
            <span onClick={handleVersionClick} className="p-1 mr-auto ml-auto  text-[0.9rem]">
              {`نسخه API: ${appSetting?.apiVersion}`}
            </span>
          </Drawer>
        )} */}
      <Box
        component="main"
        sx={{
          backgroundColor: (theme) =>
            theme.palette.mode === "light" ? "#fff" : theme.palette.grey[900],
          flexGrow: 1,
          marginTop: "94px",
          height: "calc(100dvh - 94px)",
          overflow: "auto",
          position: "relative",
          width: "calc(100% - 60px)",
          boxShadow: "none !important",
        }}
      >
        {cache.map(({ path, element }) => (
          <Stack
            key={path}
            style={{
              display:
                path === `${location.pathname}${location.search}`
                  ? "flex"
                  : "none",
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

export default CustomerLayout;
