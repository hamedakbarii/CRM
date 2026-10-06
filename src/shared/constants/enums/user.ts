enum User {
  /**
   * نا مشخص
   */
  None,
  /**
   * کاربر
   */
  User,
  /**
   * ادمین
   */
  Admin,
  /**
   * شرکت
   */
  Company,
  /**
   * پشتیبانی
   */
  Suport,
  /**
   * مشتری
   */
  Customer,
  /**
   * کارمند
   */
  Employee,
  /**
   * سوپر ادمین
   */
  SuperAdmin,
}

const UserLabelFa = {
  [User.None]: "نامشخص",
  [User.User]: "کاربر",
  [User.Admin]: "ادمین",
  [User.Company]: "شرکت",
  [User.Suport]: "پشتیبانی",
  [User.Customer]: "مشتری",
  [User.Employee]: "کارمند",
  [User.SuperAdmin]: "سوپر ادمین",
} as const;

const UserLabelEng = {
  [User.None]: "None",
  [User.User]: "User",
  [User.Admin]: "Admin",
  [User.Company]: "Company",
  [User.Suport]: "Suport",
  [User.Customer]: "Customer",
  [User.Employee]: "Employee",
  [User.SuperAdmin]: "SuperAdmin",
} as const;

type IUserLabelFa = (typeof UserLabelFa)[User];
type IUserLabelEng = (typeof UserLabelEng)[User];

export {
  User,
  UserLabelFa,
  UserLabelEng,
  type IUserLabelFa,
  type IUserLabelEng,
};
