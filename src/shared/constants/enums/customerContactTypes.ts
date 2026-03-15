enum CustomerContactTypes {
  /**
   * مدیر اصلی
   */
  MainManager,
  /**
   * مدیر داخلی
   */
  InternalManager,
  /**
   * مسئول فناوری اطلاعات
   */
  ITManager,
  /**
   *  مسئول فنی
   */
  TechnicalManager,
  /**
   * حسابدار
   */
  Accountant,
  /**
   * پرستار
   */
  Nurse,
  /**
   * منشی
   */
  Secretary,
  /**
   * راهبر
   */
  Guide,
  /**
   * سایر
   */
  Others,
}

const CustomerContactTypesLabel = {
  [CustomerContactTypes.MainManager]: "مدیر اصلی",
  [CustomerContactTypes.InternalManager]: "مدیر داخلی",
  [CustomerContactTypes.ITManager]: "مسئول فناوری اطلاعات",
  [CustomerContactTypes.TechnicalManager]: "مسئول فنی",
  [CustomerContactTypes.Accountant]: "حسابدار",
  [CustomerContactTypes.Nurse]: "پرستار",
  [CustomerContactTypes.Secretary]: "منشی",
  [CustomerContactTypes.Guide]: "راهبر",
  [CustomerContactTypes.Others]: "سایر",
};

type ICustomerContactTypesLabel =
  (typeof CustomerContactTypesLabel)[CustomerContactTypes];

export {
  CustomerContactTypes,
  CustomerContactTypesLabel,
  ICustomerContactTypesLabel,
};
