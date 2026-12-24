export interface Opportunity {
  opportunityID: number;
  accountID: number;
  accountName: string;
  contactID?: number;
  name: string;
  stage: OpportunityStage;
  amount: number;
  probability: number;
  expectedCloseDate?: string;
  ownerUserID: number;
  createdAt: string;
}

export type OpportunityStage =
  | 'Prospecting'
  | 'Qualification'
  | 'Proposal'
  | 'Negotiation'
  | 'ClosedWon'
  | 'ClosedLost';

export interface OpportunityCreate {
  accountID: number;
  name: string;
  stage: OpportunityStage;
  amount: number;
  probability: number;
  expectedCloseDate?: string;
}
