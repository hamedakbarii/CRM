import { Stack } from "@mui/material";
import { cn } from "../lib";

interface ContainerProps {
  className?: string;
  children: React.ReactNode;
}

const Container = ({ className, children }: ContainerProps) => {
  return <Stack className={cn("px-4 py-2", className)}>{children}</Stack>;
};

export default Container;
