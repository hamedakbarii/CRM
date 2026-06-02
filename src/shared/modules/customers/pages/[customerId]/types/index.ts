import { IGetCustomerResponse } from "../../../services/models/getCustomer";

interface EditCustomerFormProps {
  customer: IGetCustomerResponse | null;
}
enum TabKind {
  /**
   * اطلاعات پایه
   */
  BaseInfo,
  /**
   * اطلاعات محصول
   */
  ProductInfo,
  /**
   * اطلاعات درگاه پرداخت
   */
  ATMInfo,
  /**
   * اطلاعات پیامک
   */
  SmsInfo,
  /**
   * اطلاعات کاربر
   */
  UserInfo,
}

const TabKindLabel = {
  [TabKind.BaseInfo]: "اطلاعات پایه",
  [TabKind.ProductInfo]: "اطلاعات محصول",
  [TabKind.ATMInfo]: "اطلاعات درگاه پرداخت",
  [TabKind.SmsInfo]: "اطلاعات پیامک",
  [TabKind.UserInfo]: "اطلاعات کاربر",
} as const;

export { TabKindLabel, EditCustomerFormProps, TabKind };
