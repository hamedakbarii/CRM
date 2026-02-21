enum User {
  None,
  Doctor,
  Patient,
  Center,
  Admin,
}

const UserLabelFa = {
  [User.None]: "نامشخص",
  [User.Center]: "مرکز",
  [User.Admin]: "ادمین",
  [User.Doctor]: "پزشک",
  [User.Patient]: "بیمار",
} as const;

const UserLabelEng = {
  [User.None]: "None",
  [User.Center]: "Center",
  [User.Admin]: "Admin",
  [User.Doctor]: "Doctor",
  [User.Patient]: "Patient",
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
