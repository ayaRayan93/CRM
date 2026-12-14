export interface Account {
  accountID: number;
  accountName: string;
  industry?: string;
  website?: string;
  phone?: string;
  email?: string;
  city?: string;
  country?: string;
  annualRevenue?: number;
  status: 'Active' | 'Inactive' | 'Prospect';
  ownerUserID: number;
  createdAt: string;
}

export interface AccountCreate {
  accountName: string;
  industry?: string;
  website?: string;
  phone?: string;
  email?: string;
  city?: string;
  country?: string;
  annualRevenue?: number;
  status: string;
}
