import { FC } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IconButton, Stack } from "@mui/material";

import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import { ITabItems } from "@/app/providers/tabProvider/types";

interface IProps {
  tab: ITabItems;
  onClose: (tab: ITabItems) => void;
}

const UrlTab: FC<IProps> = ({ tab, onClose }) => {
  const location = useLocation();

  const currentLocation = decodeURIComponent(
    `${location.pathname}${location.search}`,
  );
  const tabPathWithoutHash = decodeURIComponent(tab.path).split("#")[0];

  const isActive = currentLocation === tabPathWithoutHash;

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: tab.path });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    // cursor: "grab",
  };
  const handleClick = () => {
    onClose(tab);
  };

  return (
    <Stack
      direction={"row"}
      alignItems={"center"}
      spacing={1}
      className={`!shadow-none relative min-w-[186px] h-[30px] px-2 rounded-t-[3px] transition-colors duration-200 group ${
        isActive
          ? "border border-b-0 border-slate-50 bg-[#fefefe] text-primary"
          : "bg-primary/70 hover:bg-primary text-primary"
      } `}
      ref={setNodeRef}
      style={style}
    >
      <div className="group-hover:hidden w-[1px] h-3 absolute right-0 bg-gray-50/30" />
      <ICONS.Grip
        {...attributes}
        {...listeners}
        fontSize="small"
        className={`cursor-move text-black`}
      />
      <NavLink
        to={tab.path}
        className={`!text-[0.7rem] w-full whitespace-nowrap cursor-pointer text-black`}
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
      >
        {tab.title.length > 20 ? (
          <TooltipUI title={tab.title}>
            <span>{`${tab.title.slice(0, 20)}...`}</span>
          </TooltipUI>
        ) : (
          tab.title
        )}{" "}
      </NavLink>

      {tab.path !== "" && (
        <IconButton
          className={`!mr-auto hover:!text-red-500 !transition-colors !duration-200 ${
            isActive
              ? " bg-slate-50 !text-slate-600"
              : "bg-slate-600 !text-slate-50"
          }`}
          size="small"
          onClick={handleClick}
        >
          <ICONS.Close className="!w-4 !h-4" />
        </IconButton>
      )}
    </Stack>
  );
};

export default UrlTab;
