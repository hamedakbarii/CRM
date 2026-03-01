import { Stack } from "@mui/material";

interface ContainerProps {
  children: React.ReactNode;
}

export const Container = ({ children }: ContainerProps) => {
  return <Stack className="px-4 py-2">{children}</Stack>;
};
