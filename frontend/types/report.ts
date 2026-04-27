export interface Transaction {
  date: string;
  description: string;
  amount: number;
  category: string;
  raw_description: string;
}

export interface StatementSummary {
  card_holder: string | null;
  statement_period_from: string | null;
  statement_period_to: string | null;
  total_debits: number;
  total_credits: number;
  bank: string;
}

export interface SpendingByCategory {
  category: string;
  total: number;
  count: number;
  percentage: number;
}

export interface MonthlyTrend {
  month: string;
  total_spend: number;
  top_category: string;
}

export interface Recommendation {
  type: "warning" | "tip" | "action";
  title: string;
  detail: string;
  priority: number;
}

export interface AnalysisReport {
  summary: StatementSummary;
  transactions: Transaction[];
  by_category: SpendingByCategory[];
  monthly_trends: MonthlyTrend[];
  recommendations: Recommendation[];
}
