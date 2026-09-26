export interface ISendSmsToOpportunityBody {
  opportunityIds?: number[];
  sendAll?: boolean;
  message: string;
  sendContact: boolean;
}

export interface IOpportunitySmsCalculation {
  totalPages: number;
  unitPageCost: number;
  totalCost: number;
  validMobileNumber: number;
  invalidMobilesNumber: number;
  duplicateMobilesNumber: number;
}
