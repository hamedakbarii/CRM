import DateTimeFooter from "./dateTimeFooter";

export const AnnouncementSection = () => {
  return (
    <div className="w-3/4 h-[520px] flex flex-col items-center bg-[hsla(0,0%,100%,0.8)] rounded-lg p-4">
      <img src="/images/main_logo.png" alt="logo" className="w-[200px]" />

      <DateTimeFooter />
    </div>
  );
};
