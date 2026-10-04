interface Notification {
  id?: number;
  title: string;
  description?: string;
  createDate: string;
  isSeen: boolean;
  customId: number;
  type: number | string;
  userFullName: string;
}

export { Notification };
