enum FolderFileTypes {
  /**
   * سایر
   */
  Others,
  /**
   * کاربر
   */
  User,
  /**
   * تیکت
   */
  Ticket,
  /**
   * پاسخ تیکت
   */
  TicketMessage,
  /**
   * یادداشت مشتری
   */
  CustomerNote,
  /**
   * تسک
   */
  Task,
}

const FolderFileTypesLabel = {
  [FolderFileTypes.Others]: "سایر",
  [FolderFileTypes.User]: "کاربر",
  [FolderFileTypes.Ticket]: "تیکت",
  [FolderFileTypes.TicketMessage]: "پاسخ تیکت",
  [FolderFileTypes.CustomerNote]: "یادداشت مشتری",
  [FolderFileTypes.Task]: "تسک",
} as const;

type IFolderFileTypesLabel = (typeof FolderFileTypesLabel)[FolderFileTypes];

export { FolderFileTypes, FolderFileTypesLabel, type IFolderFileTypesLabel };
