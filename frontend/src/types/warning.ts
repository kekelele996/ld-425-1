export type WarningCategory = 'DelayedConstruction' | 'BudgetOverrun' | 'MaterialNotReceived';
export type RiskLevel = 'High' | 'Medium' | 'Low';

export interface WarningItem {
  id: string;
  category: WarningCategory;
  riskLevel: RiskLevel;
  title: string;
  detail: string;
  relatedId: string;
  projectId: string;
}

export interface WarningSummary {
  total: number;
  high: number;
  medium: number;
  low: number;
  delayedConstruction: number;
  budgetOverrun: number;
  materialNotReceived: number;
}
