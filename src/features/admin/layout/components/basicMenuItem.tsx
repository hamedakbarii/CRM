import { useLocation, useNavigate } from "react-router-dom";
import { Stack } from "@mui/material";

import { cn } from "@/shared/lib";

import { IBasicSubMenu } from "../types";

interface IProps {
  beforeNavigate: (item: IBasicSubMenu) => void;
  item: IBasicSubMenu;
}

const BasicMenuItem: React.FC<IProps> = ({ beforeNavigate, item }) => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  const handleClick = () => {
    if (beforeNavigate) beforeNavigate(item);
    if (item.path) navigate(`/${item.path}`);
  };

  const isActive = `${pathname}${search}` === item.path;

  return (
    <>
      <Stack
        key={item.id}
        onClick={() => handleClick()}
        className={cn(
          "w-full cursor-pointer text-slate-100 hover:bg-gray-100 hover:text-primary py-1 text-xs transition-colors duration-300 rounded-sm",
          isActive && "text-primary bg-gray-100",
        )}
        spacing={2}
        justifyContent={"start"}
        alignItems="center"
        direction={"row"}
      >
        <div className="w-2 h-2 rounded-full bg-slate-400" />
        <span>{item.subTitle}</span>
      </Stack>
    </>
  );
};

export default BasicMenuItem;
