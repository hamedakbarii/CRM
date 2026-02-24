import { Stack } from "@mui/material";

interface ContainerProps {
  children: React.ReactNode;
}

export const Container = ({ children }: ContainerProps) => {
  return <Stack className="!space-y-3 px-4 py-2">{children}</Stack>;
};
