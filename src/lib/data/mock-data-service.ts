import { DataService } from "./data-service";
import {
  Transaction, Category, CategoryHierarchy, Account, Budget,
  RecurringCharge, DashboardMetrics, MonthlyTrend, DailySpend,
  CategorySpend, TransactionFilters, ImportResult, CategorizationResult,
} from "./types";
import {
  generateMockTransactions, generateMockBudgets, generateMockRecurring,
  MOCK_ACCOUNTS, CATEGORY_HIERARCHY, flattenCategories,
} from "./mock-data";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/categorizer/rules";
import { categorizeBatch } from "@/lib/categorizer/engine";

let _transactions: Transaction[] | null = null;
let _budgets: Budget[] | null = null;

function getTransactionStore(): Transaction[] {
  if (!_transactions) {
    _transactions = generateMockTransactions(7);
  }
  return _transactions;
}

function getBudgetStore(): Budget[] {
  if (!_budgets) {
    _budgets = generateMockBudgets();
    const txns = getTransactionStore();
    const currentMonth = new Date().toISOString().substring(0, 7);
    for (const b of _budgets) {
      const monthTxns = txns.filter(
        (t) => t.date.startsWith(currentMonth) && t.category_l1 === b.category_l1 && t.amount < 0
      );
      b.current_spend = Math.abs(monthTxns.reduce((s, t) => s + t.amount, 0));
    }
  }
  return _budgets;
}

export const mockDataService: DataService = {
  async getTransactions(filters?: TransactionFilters) {
    let data = [...getTransactionStore()];

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (t) =>
          t.description_raw.toLowerCase().includes(q) ||
          t.merchant_clean.toLowerCase().includes(q) ||
          t.category_l1.toLowerCase().includes(q) ||
          t.category_l2.toLowerCase().includes(q)
      );
    }
    if (filters?.category_l1) data = data.filter((t) => t.category_l1 === filters.category_l1);
    if (filters?.category_l2) data = data.filter((t) => t.category_l2 === filters.category_l2);
    if (filters?.date_from) data = data.filter((t) => t.date >= filters.date_from!);
    if (filters?.date_to) data = data.filter((t) => t.date <= filters.date_to!);
    if (filters?.amount_min !== undefined) data = data.filter((t) => Math.abs(t.amount) >= filters.amount_min!);
    if (filters?.amount_max !== undefined) data = data.filter((t) => Math.abs(t.amount) <= filters.amount_max!);
    if (filters?.transaction_type) data = data.filter((t) => t.transaction_type === filters.transaction_type);
    if (filters?.is_recurring !== undefined) data = data.filter((t) => t.is_recurring === filters.is_recurring);

    const sortBy = filters?.sort_by ?? "date";
    const sortDir = filters?.sort_dir ?? "desc";
    data.sort((a, b) => {
      const aVal = a[sortBy as keyof Transaction];
      const bVal = b[sortBy as keyof Transaction];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });

    const total = data.length;
    const page = filters?.page ?? 1;
    const pageSize = filters?.page_size ?? 50;
    const start = (page - 1) * pageSize;
    data = data.slice(start, start + pageSize);

    return { data, total };
  },

  async getTransaction(id: string) {
    return getTransactionStore().find((t) => t.transaction_id === id) ?? null;
  },

  async createTransaction(txn) {
    const newTxn: Transaction = {
      ...txn,
      transaction_id: "txn_" + Math.random().toString(36).substring(2, 15),
      ingested_at: new Date().toISOString(),
    };
    getTransactionStore().unshift(newTxn);
    return newTxn;
  },

  async updateTransaction(id, updates) {
    const store = getTransactionStore();
    const idx = store.findIndex((t) => t.transaction_id === id);
    if (idx === -1) return null;
    store[idx] = { ...store[idx], ...updates };
    return store[idx];
  },

  async deleteTransaction(id) {
    const store = getTransactionStore();
    const idx = store.findIndex((t) => t.transaction_id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },

  async getCategories() {
    return flattenCategories();
  },

  async getCategoryHierarchy() {
    return CATEGORY_HIERARCHY;
  },

  async getAccounts() {
    return MOCK_ACCOUNTS;
  },

  async getDashboardMetrics(dateFrom?: string, dateTo?: string) {
    const txns = getTransactionStore().filter((t) => {
      if (dateFrom && t.date < dateFrom) return false;
      if (dateTo && t.date > dateTo) return false;
      return true;
    });

    const income = txns.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const expenses = Math.abs(txns.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));
    const net = income - expenses;
    const savingsRate = income > 0 ? (net / income) * 100 : 0;

    const dateRange = dateFrom && dateTo
      ? (new Date(dateTo).getTime() - new Date(dateFrom).getTime()) / 86400000
      : 30;
    const dailyBurn = expenses / Math.max(dateRange, 1);

    const budgets = getBudgetStore();
    const totalBudget = budgets.reduce((s, b) => s + b.monthly_limit, 0);
    const totalSpent = budgets.reduce((s, b) => s + b.current_spend, 0);

    const recurring = txns.filter((t) => t.is_recurring && t.amount < 0);
    const totalRecurring = Math.abs(recurring.reduce((s, t) => s + t.amount, 0)) / (dateRange / 30);

    return {
      total_income: Math.round(income * 100) / 100,
      total_expenses: Math.round(expenses * 100) / 100,
      net_cash_flow: Math.round(net * 100) / 100,
      savings_rate: Math.round(savingsRate * 10) / 10,
      daily_burn_rate: Math.round(dailyBurn * 100) / 100,
      budget_used_pct: totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 1000) / 10 : 0,
      total_recurring: Math.round(totalRecurring * 100) / 100,
      transaction_count: txns.length,
    };
  },

  async getMonthlyTrends(months = 7) {
    const txns = getTransactionStore();
    const trends: MonthlyTrend[] = [];
    const now = new Date();

    for (let m = months - 1; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const monthStr = d.toISOString().substring(0, 7);
      const monthTxns = txns.filter((t) => t.date.startsWith(monthStr));
      const income = monthTxns.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
      const expenses = Math.abs(monthTxns.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));
      trends.push({
        month: monthStr,
        income: Math.round(income * 100) / 100,
        expenses: Math.round(expenses * 100) / 100,
        net: Math.round((income - expenses) * 100) / 100,
      });
    }
    return trends;
  },

  async getDailySpend(days = 30) {
    const txns = getTransactionStore();
    const result: DailySpend[] = [];
    const now = new Date();
    const budgets = getBudgetStore();
    const totalMonthlyBudget = budgets.reduce((s, b) => s + b.monthly_limit, 0);
    const dailyBudget = totalMonthlyBudget / 30;

    for (let d = days - 1; d >= 0; d--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d);
      const dateStr = date.toISOString().split("T")[0];
      const dayTxns = txns.filter((t) => t.date === dateStr && t.amount < 0);
      const amount = Math.abs(dayTxns.reduce((s, t) => s + t.amount, 0));
      result.push({
        date: dateStr,
        amount: Math.round(amount * 100) / 100,
        budget_daily: Math.round(dailyBudget * 100) / 100,
      });
    }
    return result;
  },

  async getCategorySpend(dateFrom?: string, dateTo?: string) {
    const txns = getTransactionStore().filter((t) => {
      if (t.amount >= 0) return false;
      if (dateFrom && t.date < dateFrom) return false;
      if (dateTo && t.date > dateTo) return false;
      return true;
    });

    const grouped = new Map<string, { amount: number; count: number; l2s: Map<string, number> }>();
    for (const t of txns) {
      const key = t.category_l1;
      const existing = grouped.get(key) ?? { amount: 0, count: 0, l2s: new Map() };
      existing.amount += Math.abs(t.amount);
      existing.count++;
      existing.l2s.set(t.category_l2, (existing.l2s.get(t.category_l2) ?? 0) + Math.abs(t.amount));
      grouped.set(key, existing);
    }

    const result: CategorySpend[] = [];
    for (const [l1, data] of grouped) {
      for (const [l2, amount] of data.l2s) {
        result.push({
          category_l1: l1,
          category_l2: l2,
          amount: Math.round(amount * 100) / 100,
          count: data.count,
          color: CATEGORY_COLORS[l1] ?? "#71717a",
          icon: CATEGORY_ICONS[l1] ?? "HelpCircle",
        });
      }
    }
    return result.sort((a, b) => b.amount - a.amount);
  },

  async getBudgets(month?: string) {
    const targetMonth = month ?? new Date().toISOString().substring(0, 7);
    return getBudgetStore().filter((b) => b.month === targetMonth);
  },

  async updateBudget(id, updates) {
    const store = getBudgetStore();
    const idx = store.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    store[idx] = { ...store[idx], ...updates };
    return store[idx];
  },

  async createBudget(budget) {
    const newBudget: Budget = { ...budget, id: "bgt_" + Math.random().toString(36).substring(2, 8) };
    getBudgetStore().push(newBudget);
    return newBudget;
  },

  async getRecurringCharges() {
    return generateMockRecurring(getTransactionStore());
  },

  async importTransactions(newTxns) {
    const store = getTransactionStore();
    const existingDescs = new Set(store.map((t) => `${t.date}_${t.amount}_${t.description_raw}`));
    let imported = 0;
    let duplicates = 0;

    const toImport: Transaction[] = [];
    for (const txn of newTxns) {
      const key = `${txn.date}_${txn.amount}_${txn.description_raw}`;
      if (existingDescs.has(key)) {
        duplicates++;
        continue;
      }
      const newTxn: Transaction = {
        ...txn,
        transaction_id: "txn_" + Math.random().toString(36).substring(2, 15),
        ingested_at: new Date().toISOString(),
      };
      toImport.push(newTxn);
      imported++;
    }

    const results = categorizeBatch(toImport);
    let categorized = 0;
    let needsReview = 0;
    for (let i = 0; i < toImport.length; i++) {
      const r = results[i];
      toImport[i].category_l1 = r.category_l1;
      toImport[i].category_l2 = r.category_l2;
      toImport[i].category_l3 = r.category_l3;
      toImport[i].merchant_clean = r.merchant_clean;
      toImport[i].confidence_score = r.confidence_score;
      toImport[i].categorization_method = r.method;
      if (r.confidence_score >= 0.8) categorized++;
      else needsReview++;
    }

    store.unshift(...toImport);
    store.sort((a, b) => b.date.localeCompare(a.date));

    return {
      total_rows: newTxns.length,
      imported,
      duplicates,
      categorized,
      needs_review: needsReview,
      errors: [],
    };
  },

  async categorizeTransactions(ids: string[]) {
    const store = getTransactionStore();
    const toProcess = store.filter((t) => ids.includes(t.transaction_id));
    const results = categorizeBatch(toProcess);

    for (const r of results) {
      const txn = store.find((t) => t.transaction_id === r.transaction_id);
      if (txn) {
        txn.category_l1 = r.category_l1;
        txn.category_l2 = r.category_l2;
        txn.category_l3 = r.category_l3;
        txn.merchant_clean = r.merchant_clean;
        txn.confidence_score = r.confidence_score;
        txn.categorization_method = r.method;
      }
    }
    return results;
  },
};
