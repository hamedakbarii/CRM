import { Grid } from "@mui/material";
import { LoginSection } from "./components/login";
import { AnnouncementSection } from "./components/announcement";

const LoginPage = () => {
  return (
    <Grid className="size-full flex flex-row">
      <Grid className="!w-full md:max-w-lg xl:max-w-2xl h-full">
        <LoginSection />
      </Grid>
      <Grid className="hidden md:flex !w-full items-center justify-center size-full bg-primary">
        <AnnouncementSection />
      </Grid>
    </Grid>
  );
};

export default LoginPage;
