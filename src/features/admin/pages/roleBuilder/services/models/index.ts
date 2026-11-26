export interface IRoleBuilderSettings {
  patientHasNotVisitedFor6Months: boolean;
  patientHasNotVisitedFor12Months: boolean;
  returningPatientWithNoRecentVisits: boolean;
  decreaseInVisitFrequency: boolean;
  isVip: boolean;
  numberOfDaysForNotReturnSecondVisit: number;
  notReturnForSecondVisit: boolean;
  notReturnAfterTheFirstService: boolean;
  periodicVisitDue: boolean;
  annualCheckupDue: boolean;
  sixMonthServiceDue: boolean;
  threeMonthServiceDue: boolean;
  periodicDoctorVisitDue: boolean;
  followUpDateReached: boolean;
  overdueFollowUp: boolean;
  incompleteService: boolean;
  incompletePackage: boolean;
  internalReferralNotDone: boolean;
  prescribedLabNotDone: boolean;
  imagingNotDone: boolean;
  recommendedNextVisitOverdue: boolean;
  noShow: boolean;
  appointmentCancelled: boolean;
  multipleNoShows: boolean;
  repeatedCancellations: boolean;
  appointmentWithoutReception: boolean;
  noNextAppointment: boolean;
  complementaryServiceOpportunity: boolean;
  serviceUpgradeOpportunity: boolean;
  incompletePackageSales: boolean;
  crossSpecialtyServiceOpportunity: boolean;
  inquiryWithoutReception: boolean;
  proformaWithoutInvoice: boolean;
  quotedServiceNotPurchased: boolean;
  highServiceUsage: boolean;
  serviceCountThreshold: number;
  patientDebt: boolean;
  expiredProforma: boolean;
  partialPayment: boolean;
  highValuePatient: boolean;
  purchaseAmountThreshold: number;
  purchaseValueDecline: boolean;
  spendingDropPercent: number;
  lowSatisfaction: boolean;
  complaintRegistered: boolean;
  lowDoctorSatisfaction: boolean;
  lowReceptionSatisfaction: boolean;
  highSatisfaction: boolean;
  campaignSegmentMatch: boolean;
}

export interface IRoleBuilderFilterSettingType {
  [key: string]: unknown;
}
