export interface Transaction {
  transaction_id: string;
  account_id: string;
  date: string; // ISO date
  posted_date: string;
  description_raw: string;
  amount: number; // negative = expense, positive = deposit
  transaction_type: "debit" | "credit" | "transfer" | "fee";
  balance_after: number;
  source: "plaid" | "csv_import" | "manual";
  ingested_at: string; // ISO timestamp

  // Categorization fields
  category_l1: string;
  category_l2: string;
  category_l3: string;
  merchant_clean: string;
  is_recurring: boolean;
  recurrence_group_id: string | null;
  tags: string[];
  notes: string;
  categorization_method: "rule" | "ml" | "user_override" | "uncategorized";
  confidence_score: number; // 0-1
}

export interface Category {
  id: string;
  l1: string;
  l2: string;
  l3: string;
  icon: string;
  color: string;
  description: string;
}

export interface CategoryHierarchy {
  l1: string;
  icon: string;
  color: string;
  children: {
    l2: string;
    children: { l3: string }[];
  }[];
}

export interface Account {
  id: string;
  bank_name: string;
  account_type: "checking" | "savings" | "credit";
  nickname: string;
  last_four: string;
  balance: number;
}

export interface Budget {
  id: string;
  category_l1: string;
  category_l2: string | null;
  monthly_limit: number;
  current_spend: number;
  month: string; // YYYY-MM
}

export interface RecurringCharge {
  id: string;
  merchant_clean: string;
  amount: number;
  frequency: "weekly" | "biweekly" | "monthly" | "quarterly" | "annually";
  category_l1: string;
  category_l2: string;
  last_charged: string;
  next_expected: string;
  is_active: boolean;
  transaction_ids: string[];
}

export interface DashboardMetrics {
  total_income: number;
  total_expenses: number;
  net_cash_flow: number;
  savings_rate: number;
  daily_burn_rate: number;
  budget_used_pct: number;
  total_recurring: number;
  transaction_count: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  net: number;
}

export interface DailySpend {
  date: string;
  amount: number;
  budget_daily: number;
}

export interface CategorySpend {
  category_l1: string;
  category_l2: string;
  amount: number;
  count: number;
  color: string;
  icon: string;
}

export interface TransactionFilters {
  search?: string;
  category_l1?: string;
  category_l2?: string;
  date_from?: string;
  date_to?: string;
  amount_min?: number;
  amount_max?: number;
  transaction_type?: string;
  source?: string;
  is_recurring?: boolean;
  tags?: string[];
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}

export interface ImportResult {
  total_rows: number;
  imported: number;
  duplicates: number;
  categorized: number;
  needs_review: number;
  errors: string[];
}

export interface CategorizationResult {
  transaction_id: string;
  category_l1: string;
  category_l2: string;
  category_l3: string;
  merchant_clean: string;
  confidence_score: number;
  method: "rule" | "ml" | "user_override";
}
