import { Transaction, Account, Budget, RecurringCharge, Category, CategoryHierarchy } from "./types";
import { categorizeTransaction } from "@/lib/categorizer/engine";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/categorizer/rules";

function generateId(): string {
  return "txn_" + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

const MOCK_DESCRIPTIONS: { desc: string; amount: number; type: "debit" | "credit"; recurring?: boolean }[] = [
  { desc: "H-E-B GROCERY #147 HOUSTON TX", amount: -87.34, type: "debit" },
  { desc: "H-E-B GROCERY #203 SUGAR LAND TX", amount: -142.67, type: "debit" },
  { desc: "H-E-B GROCERY #089 KATY TX", amount: -63.21, type: "debit" },
  { desc: "WHATABURGER 1247 HOUSTON TX", amount: -12.48, type: "debit" },
  { desc: "WHATABURGER 0893 PEARLAND TX", amount: -9.87, type: "debit" },
  { desc: "CHICK-FIL-A #03847 HOUSTON TX", amount: -14.23, type: "debit" },
  { desc: "STARBUCKS STORE 48271 HOUSTON", amount: -6.75, type: "debit" },
  { desc: "STARBUCKS STORE 93847 SUGAR LAND", amount: -5.95, type: "debit" },
  { desc: "CHIPOTLE 2847 HOUSTON TX", amount: -11.50, type: "debit" },
  { desc: "MCDONALD'S F28471 HOUSTON TX", amount: -8.99, type: "debit" },
  { desc: "TACO BELL #08274 HOUSTON TX", amount: -7.42, type: "debit" },
  { desc: "PANDA EXPRESS #2847 HOUSTON TX", amount: -10.35, type: "debit" },
  { desc: "OLIVE GARDEN #1847 HOUSTON TX", amount: -45.72, type: "debit" },
  { desc: "CHILI'S GRILL BAR HOUSTON TX", amount: -38.94, type: "debit" },
  { desc: "DOORDASH*CHIPOTLE HOUSTON TX", amount: -18.47, type: "debit" },
  { desc: "UBER EATS PENDING HOUSTON TX", amount: -22.31, type: "debit" },

  { desc: "SHELL OIL 57482910 HOUSTON TX", amount: -48.50, type: "debit" },
  { desc: "CHEVRON 93847 SUGAR LAND TX", amount: -52.30, type: "debit" },
  { desc: "BUC-EE'S #28 KATY TX", amount: -61.24, type: "debit" },
  { desc: "VALERO 28471 HOUSTON TX", amount: -44.18, type: "debit" },
  { desc: "UBER TRIP HOUSTON TX", amount: -18.50, type: "debit" },
  { desc: "LYFT RIDE HOUSTON TX", amount: -15.75, type: "debit" },

  { desc: "WALMART SUPERCENTER #4817 HOUSTON", amount: -67.82, type: "debit" },
  { desc: "TARGET 00284 HOUSTON TX", amount: -54.39, type: "debit" },
  { desc: "AMAZON.COM*284719 AMZN.COM/BILL", amount: -29.99, type: "debit" },
  { desc: "AMAZON.COM*847291 AMZN.COM/BILL", amount: -45.67, type: "debit" },
  { desc: "BEST BUY 00847 HOUSTON TX", amount: -199.99, type: "debit" },
  { desc: "APPLE.COM/BILL CUPERTINO CA", amount: -79.99, type: "debit" },
  { desc: "HOME DEPOT #4728 HOUSTON TX", amount: -87.42, type: "debit" },
  { desc: "IKEA HOUSTON TX", amount: -234.56, type: "debit" },

  { desc: "NETFLIX.COM LOS GATOS CA", amount: -15.99, type: "debit", recurring: true },
  { desc: "SPOTIFY USA NEW YORK NY", amount: -10.99, type: "debit", recurring: true },
  { desc: "HULU 877-8244858 CA", amount: -17.99, type: "debit", recurring: true },
  { desc: "DISNEY PLUS 888-9057888", amount: -13.99, type: "debit", recurring: true },
  { desc: "HBO MAX PURCHASE CA", amount: -15.99, type: "debit", recurring: true },
  { desc: "YOUTUBE PREMIUM GOOGLE", amount: -13.99, type: "debit", recurring: true },
  { desc: "AMAZON PRIME*284719 AMZN.COM", amount: -14.99, type: "debit", recurring: true },
  { desc: "STEAM PURCHASE 425-9528100 WA", amount: -59.99, type: "debit" },

  { desc: "CENTERPOINT ENERGY HOUSTON TX", amount: -145.82, type: "debit", recurring: true },
  { desc: "AT&T WIRELESS 800-2888932", amount: -85.00, type: "debit", recurring: true },
  { desc: "XFINITY INTERNET HOUSTON TX", amount: -79.99, type: "debit", recurring: true },
  { desc: "GEICO AUTO INSURANCE", amount: -142.50, type: "debit", recurring: true },
  { desc: "CITY OF HOUSTON WATER DEPT", amount: -67.34, type: "debit", recurring: true },

  { desc: "CVS PHARMACY #4827 HOUSTON TX", amount: -24.87, type: "debit" },
  { desc: "WALGREENS #09847 HOUSTON TX", amount: -18.43, type: "debit" },
  { desc: "PLANET FITNESS HOUSTON TX", amount: -24.99, type: "debit", recurring: true },

  { desc: "RENT PAYMENT - APT 4B HOUSTON", amount: -1650.00, type: "debit", recurring: true },
  { desc: "COSTCO WHSE #847 HOUSTON TX", amount: -178.43, type: "debit" },

  { desc: "DIRECT DEPOSIT - PAYROLL CENTERPOINT", amount: 3842.50, type: "credit", recurring: true },
  { desc: "DIRECT DEPOSIT - PAYROLL CENTERPOINT", amount: 3842.50, type: "credit", recurring: true },
  { desc: "INTEREST PAID", amount: 4.82, type: "credit" },
  { desc: "VENMO PAYMENT FROM JOHN D", amount: 50.00, type: "credit" },
  { desc: "ZELLE PAYMENT FROM MARIA G", amount: 75.00, type: "credit" },
  { desc: "REFUND - AMAZON.COM", amount: 29.99, type: "credit" },
  { desc: "CASH APP FROM $FRIEND", amount: 25.00, type: "credit" },
];

function randomVariation(amount: number, pct: number = 0.15): number {
  const variation = amount * pct * (Math.random() * 2 - 1);
  return Math.round((amount + variation) * 100) / 100;
}

function dateToStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

export function generateMockTransactions(months: number = 7): Transaction[] {
  const transactions: Transaction[] = [];
  const now = new Date();
  let balance = 8450.32;

  for (let m = months - 1; m >= 0; m--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();

    for (const template of MOCK_DESCRIPTIONS) {
      const occurrences = template.recurring ? 1 : Math.random() > 0.4 ? 1 : 0;
      for (let o = 0; o < occurrences; o++) {
        const day = Math.min(Math.floor(Math.random() * daysInMonth) + 1, daysInMonth);
        const txnDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);

        if (txnDate > now) continue;

        const amount = randomVariation(template.amount);
        balance += amount;

        const cat = categorizeTransaction(template.desc, amount);
        const txn: Transaction = {
          transaction_id: generateId(),
          account_id: "acct_checking_001",
          date: dateToStr(txnDate),
          posted_date: dateToStr(new Date(txnDate.getTime() + 86400000)),
          description_raw: template.desc,
          amount,
          transaction_type: template.type,
          balance_after: Math.round(balance * 100) / 100,
          source: "csv_import",
          ingested_at: new Date().toISOString(),
          category_l1: cat?.category_l1 ?? "Uncategorized",
          category_l2: cat?.category_l2 ?? "Unknown",
          category_l3: cat?.category_l3 ?? "Unknown",
          merchant_clean: cat?.merchant_clean ?? template.desc.substring(0, 20),
          is_recurring: template.recurring ?? false,
          recurrence_group_id: template.recurring ? `recur_${template.desc.substring(0, 10).replace(/\s/g, "_").toLowerCase()}` : null,
          tags: [],
          notes: "",
          categorization_method: cat ? cat.method : "uncategorized",
          confidence_score: cat?.confidence_score ?? 0,
        };
        transactions.push(txn);
      }
    }
  }

  transactions.sort((a, b) => b.date.localeCompare(a.date));
  return transactions;
}

export const MOCK_ACCOUNTS: Account[] = [
  { id: "acct_checking_001", bank_name: "Chase", account_type: "checking", nickname: "Primary Checking", last_four: "4821", balance: 8450.32 },
  { id: "acct_savings_001", bank_name: "Chase", account_type: "savings", nickname: "Emergency Fund", last_four: "7293", balance: 15230.00 },
  { id: "acct_credit_001", bank_name: "Amex", account_type: "credit", nickname: "Blue Cash", last_four: "1094", balance: -1247.82 },
];

export function generateMockBudgets(): Budget[] {
  const currentMonth = new Date().toISOString().substring(0, 7);
  return [
    { id: "bgt_1", category_l1: "Food & Dining", category_l2: null, monthly_limit: 800, current_spend: 0, month: currentMonth },
    { id: "bgt_2", category_l1: "Transportation", category_l2: null, monthly_limit: 300, current_spend: 0, month: currentMonth },
    { id: "bgt_3", category_l1: "Entertainment", category_l2: null, monthly_limit: 200, current_spend: 0, month: currentMonth },
    { id: "bgt_4", category_l1: "Shopping", category_l2: null, monthly_limit: 400, current_spend: 0, month: currentMonth },
    { id: "bgt_5", category_l1: "Bills & Utilities", category_l2: null, monthly_limit: 600, current_spend: 0, month: currentMonth },
    { id: "bgt_6", category_l1: "Housing", category_l2: null, monthly_limit: 1800, current_spend: 0, month: currentMonth },
    { id: "bgt_7", category_l1: "Health & Fitness", category_l2: null, monthly_limit: 150, current_spend: 0, month: currentMonth },
  ];
}

export function generateMockRecurring(transactions: Transaction[]): RecurringCharge[] {
  const recurringGroups = new Map<string, Transaction[]>();
  for (const txn of transactions) {
    if (txn.is_recurring && txn.recurrence_group_id) {
      const group = recurringGroups.get(txn.recurrence_group_id) ?? [];
      group.push(txn);
      recurringGroups.set(txn.recurrence_group_id, group);
    }
  }

  const charges: RecurringCharge[] = [];
  for (const [groupId, txns] of recurringGroups) {
    const latest = txns.sort((a, b) => b.date.localeCompare(a.date))[0];
    const avgAmount = txns.reduce((s, t) => s + Math.abs(t.amount), 0) / txns.length;
    const nextDate = new Date(latest.date);
    nextDate.setMonth(nextDate.getMonth() + 1);

    charges.push({
      id: groupId,
      merchant_clean: latest.merchant_clean,
      amount: Math.round(avgAmount * 100) / 100,
      frequency: "monthly",
      category_l1: latest.category_l1,
      category_l2: latest.category_l2,
      last_charged: latest.date,
      next_expected: dateToStr(nextDate),
      is_active: true,
      transaction_ids: txns.map((t) => t.transaction_id),
    });
  }

  return charges.sort((a, b) => b.amount - a.amount);
}

export const CATEGORY_HIERARCHY: CategoryHierarchy[] = [
  {
    l1: "Food & Dining", icon: CATEGORY_ICONS["Food & Dining"], color: CATEGORY_COLORS["Food & Dining"],
    children: [
      { l2: "Groceries", children: [{ l3: "Supermarket" }, { l3: "Wholesale" }, { l3: "Specialty" }, { l3: "Organic" }, { l3: "Discount" }] },
      { l2: "Dining Out", children: [{ l3: "Fast Food" }, { l3: "Fast Casual" }, { l3: "Sit-Down" }, { l3: "Fine Dining" }] },
      { l2: "Coffee & Tea", children: [{ l3: "Coffee Shop" }] },
      { l2: "Delivery", children: [{ l3: "Food Delivery" }] },
    ],
  },
  {
    l1: "Housing", icon: CATEGORY_ICONS["Housing"], color: CATEGORY_COLORS["Housing"],
    children: [
      { l2: "Rent", children: [{ l3: "Monthly Rent" }] },
      { l2: "Mortgage", children: [{ l3: "Home Loan" }] },
      { l2: "Home Improvement", children: [{ l3: "Hardware" }, { l3: "Materials" }] },
      { l2: "Furniture", children: [{ l3: "Home" }] },
    ],
  },
  {
    l1: "Transportation", icon: CATEGORY_ICONS["Transportation"], color: CATEGORY_COLORS["Transportation"],
    children: [
      { l2: "Fuel", children: [{ l3: "Gas Station" }] },
      { l2: "Rideshare", children: [{ l3: "Ride" }] },
      { l2: "Public Transit", children: [{ l3: "Bus" }, { l3: "Metro" }] },
      { l2: "Maintenance", children: [{ l3: "Repair" }, { l3: "Oil Change" }] },
    ],
  },
  {
    l1: "Shopping", icon: CATEGORY_ICONS["Shopping"], color: CATEGORY_COLORS["Shopping"],
    children: [
      { l2: "Online", children: [{ l3: "Marketplace" }] },
      { l2: "Electronics", children: [{ l3: "Retail" }, { l3: "Apple" }] },
      { l2: "General Merchandise", children: [{ l3: "Department Store" }] },
    ],
  },
  {
    l1: "Entertainment", icon: CATEGORY_ICONS["Entertainment"], color: CATEGORY_COLORS["Entertainment"],
    children: [
      { l2: "Streaming", children: [{ l3: "Video" }, { l3: "Music" }, { l3: "Bundle" }] },
      { l2: "Gaming", children: [{ l3: "Console" }, { l3: "PC" }] },
    ],
  },
  {
    l1: "Bills & Utilities", icon: CATEGORY_ICONS["Bills & Utilities"], color: CATEGORY_COLORS["Bills & Utilities"],
    children: [
      { l2: "Electric", children: [{ l3: "Power" }] },
      { l2: "Phone", children: [{ l3: "Mobile" }] },
      { l2: "Internet", children: [{ l3: "ISP" }] },
      { l2: "Water", children: [{ l3: "Municipal" }] },
      { l2: "Insurance", children: [{ l3: "Auto" }, { l3: "General" }] },
    ],
  },
  {
    l1: "Health & Fitness", icon: CATEGORY_ICONS["Health & Fitness"], color: CATEGORY_COLORS["Health & Fitness"],
    children: [
      { l2: "Pharmacy", children: [{ l3: "Drugstore" }] },
      { l2: "Gym", children: [{ l3: "Membership" }] },
    ],
  },
  {
    l1: "Income", icon: CATEGORY_ICONS["Income"], color: CATEGORY_COLORS["Income"],
    children: [
      { l2: "Salary", children: [{ l3: "Paycheck" }] },
      { l2: "Interest", children: [{ l3: "Bank Interest" }] },
      { l2: "Refund", children: [{ l3: "Return" }] },
      { l2: "Other", children: [{ l3: "Miscellaneous" }] },
    ],
  },
  {
    l1: "Transfer", icon: CATEGORY_ICONS["Transfer"], color: CATEGORY_COLORS["Transfer"],
    children: [
      { l2: "P2P", children: [{ l3: "Zelle" }, { l3: "Venmo" }, { l3: "Cash App" }] },
      { l2: "Internal", children: [{ l3: "Bank Transfer" }] },
    ],
  },
  {
    l1: "Fees & Charges", icon: CATEGORY_ICONS["Fees & Charges"], color: CATEGORY_COLORS["Fees & Charges"],
    children: [
      { l2: "ATM", children: [{ l3: "Fee" }] },
      { l2: "Bank Fee", children: [{ l3: "Overdraft" }, { l3: "Service Fee" }] },
    ],
  },
];

export function flattenCategories(): Category[] {
  const categories: Category[] = [];
  for (const h of CATEGORY_HIERARCHY) {
    for (const l2 of h.children) {
      for (const l3 of l2.children) {
        categories.push({
          id: `cat_${h.l1}_${l2.l2}_${l3.l3}`.replace(/\s+/g, "_").toLowerCase(),
          l1: h.l1,
          l2: l2.l2,
          l3: l3.l3,
          icon: h.icon,
          color: h.color,
          description: `${h.l1} > ${l2.l2} > ${l3.l3}`,
        });
      }
    }
  }
  return categories;
}
