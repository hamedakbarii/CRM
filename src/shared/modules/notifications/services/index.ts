import http from "@/app/config/intereptor";

const getUserNotifications = async (
  userId: number,
  page: number,
  pageSize: number,
) => {
  const res = await http.get(
    `V1/UserNotification?userId=${userId}&IsToday=true&pageNumber=${page}&pageSize=${pageSize}`,
  );
  return res?.data;
};

export { getUserNotifications };
