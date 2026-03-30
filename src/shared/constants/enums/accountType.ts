/**
 * Represents the type of account.
 */
enum AccountType {
  /**
  
  /**
   * Real person (Individual / حقیقی)
   */
  Real = 1,
  /**
   * Legal entity (Company / حقوقی)
   */
  Legal = 2,
}

const AccountTypeLabel = {

  [AccountType.Real]: "حقیقی",
  [AccountType.Legal]: "حقوقی",
} as const;

type IAccountTypeLabel = (typeof AccountTypeLabel)[AccountType];

export { AccountType, AccountTypeLabel, type IAccountTypeLabel };
