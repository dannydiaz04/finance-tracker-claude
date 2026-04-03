import {
  Transaction,
  Category,
  CategoryHierarchy,
  Account,
  Budget,
  RecurringCharge,
  DashboardMetrics,
  MonthlyTrend,
  DailySpend,
  CategorySpend,
  TransactionFilters,
  ImportResult,
  CategorizationResult,
} from "./types";

export interface DataService {
  // Transactions
  getTransactions(filters?: TransactionFilters): Promise<{ data: Transaction[]; total: number }>;
  getTransaction(id: string): Promise<Transaction | null>;
  createTransaction(txn: Omit<Transaction, "transaction_id" | "ingested_at">): Promise<Transaction>;
  updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | null>;
  deleteTransaction(id: string): Promise<boolean>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryHierarchy(): Promise<CategoryHierarchy[]>;

  // Accounts
  getAccounts(): Promise<Account[]>;

  // Analytics
  getDashboardMetrics(dateFrom?: string, dateTo?: string): Promise<DashboardMetrics>;
  getMonthlyTrends(months?: number): Promise<MonthlyTrend[]>;
  getDailySpend(days?: number): Promise<DailySpend[]>;
  getCategorySpend(dateFrom?: string, dateTo?: string): Promise<CategorySpend[]>;

  // Budgets
  getBudgets(month?: string): Promise<Budget[]>;
  updateBudget(id: string, updates: Partial<Budget>): Promise<Budget | null>;
  createBudget(budget: Omit<Budget, "id">): Promise<Budget>;

  // Recurring
  getRecurringCharges(): Promise<RecurringCharge[]>;

  // Import
  importTransactions(transactions: Omit<Transaction, "transaction_id" | "ingested_at">[]): Promise<ImportResult>;

  // Categorization
  categorizeTransactions(ids: string[]): Promise<CategorizationResult[]>;
}
