export type RiskLevel = 'High' | 'Medium' | 'Low';

export interface WarningItem {
  id: string;
  category: 'DelayedConstruction' | 'BudgetOverrun' | 'MaterialNotReceived';
  riskLevel: RiskLevel;
  title: string;
  detail: string;
  relatedId: string;
  projectId: string;
}
