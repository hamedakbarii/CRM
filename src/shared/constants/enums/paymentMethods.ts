enum PaymentMethods {
  /**
   * سامان کیش
   */
  Sep = 1,
  /**
   * به پرداخت
   */
  BehPardakht,
  /**
   * ایران کیش
   */
  IranKish,
  /**
   * سداد
   */
  Sedad,
  /**
   * پارسیان
   */
  Parsian,
  /**
   * سایر
   */
  Others,
}

const PaymentMethodsLabel = {
  [PaymentMethods.Sep]: "سامان کیش",
  [PaymentMethods.BehPardakht]: "به پرداخت",
  [PaymentMethods.IranKish]: "ایران کیش",
  [PaymentMethods.Sedad]: "سداد",
  [PaymentMethods.Parsian]: "پارسیان",
  [PaymentMethods.Others]: "سایر",
};

type IPaymentMethodsLabel = (typeof PaymentMethodsLabel)[PaymentMethods];
const PaymentMethodsLength = Object.keys(PaymentMethods).filter((k) =>
  isNaN(Number(k))
).length;

export {
  PaymentMethods,
  PaymentMethodsLabel,
  PaymentMethodsLength,
  type IPaymentMethodsLabel,
};
