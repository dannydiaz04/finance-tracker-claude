export interface CategorizationRule {
  pattern: RegExp;
  category: { l1: string; l2: string; l3: string };
  merchant_clean: string;
  confidence: number;
}

export const CATEGORY_COLORS: Record<string, string> = {
  "Housing": "#8b5cf6",
  "Food & Dining": "#00f0ff",
  "Transportation": "#fbbf24",
  "Shopping": "#f472b6",
  "Entertainment": "#a78bfa",
  "Health & Fitness": "#00ff88",
  "Bills & Utilities": "#fb923c",
  "Income": "#00ff88",
  "Transfer": "#64748b",
  "Education": "#38bdf8",
  "Travel": "#e879f9",
  "Personal Care": "#f9a8d4",
  "Fees & Charges": "#ff3366",
  "Gifts & Donations": "#c084fc",
  "Investments": "#2dd4bf",
  "Uncategorized": "#71717a",
};

export const CATEGORY_ICONS: Record<string, string> = {
  "Housing": "Home",
  "Food & Dining": "UtensilsCrossed",
  "Transportation": "Car",
  "Shopping": "ShoppingBag",
  "Entertainment": "Tv",
  "Health & Fitness": "Heart",
  "Bills & Utilities": "Zap",
  "Income": "TrendingUp",
  "Transfer": "ArrowLeftRight",
  "Education": "GraduationCap",
  "Travel": "Plane",
  "Personal Care": "Scissors",
  "Fees & Charges": "AlertTriangle",
  "Gifts & Donations": "Gift",
  "Investments": "BarChart3",
  "Uncategorized": "HelpCircle",
};

export const CATEGORIZATION_RULES: CategorizationRule[] = [
  // Groceries
  { pattern: /h[\s-]?e[\s-]?b/i, category: { l1: "Food & Dining", l2: "Groceries", l3: "Supermarket" }, merchant_clean: "H-E-B", confidence: 0.98 },
  { pattern: /kroger/i, category: { l1: "Food & Dining", l2: "Groceries", l3: "Supermarket" }, merchant_clean: "Kroger", confidence: 0.98 },
  { pattern: /walmart.*(?:grocery|supercenter|neighborhood)/i, category: { l1: "Food & Dining", l2: "Groceries", l3: "Supermarket" }, merchant_clean: "Walmart Grocery", confidence: 0.95 },
  { pattern: /walmart/i, category: { l1: "Shopping", l2: "General Merchandise", l3: "Department Store" }, merchant_clean: "Walmart", confidence: 0.85 },
  { pattern: /costco/i, category: { l1: "Food & Dining", l2: "Groceries", l3: "Wholesale" }, merchant_clean: "Costco", confidence: 0.90 },
  { pattern: /trader\s*joe/i, category: { l1: "Food & Dining", l2: "Groceries", l3: "Specialty" }, merchant_clean: "Trader Joe's", confidence: 0.98 },
  { pattern: /whole\s*foods/i, category: { l1: "Food & Dining", l2: "Groceries", l3: "Organic" }, merchant_clean: "Whole Foods", confidence: 0.98 },
  { pattern: /aldi/i, category: { l1: "Food & Dining", l2: "Groceries", l3: "Discount" }, merchant_clean: "ALDI", confidence: 0.98 },
  { pattern: /target/i, category: { l1: "Shopping", l2: "General Merchandise", l3: "Department Store" }, merchant_clean: "Target", confidence: 0.85 },

  // Fast Food & Restaurants
  { pattern: /whataburger/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Fast Food" }, merchant_clean: "Whataburger", confidence: 0.98 },
  { pattern: /chick[\s-]?fil[\s-]?a/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Fast Food" }, merchant_clean: "Chick-fil-A", confidence: 0.98 },
  { pattern: /mcdonald/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Fast Food" }, merchant_clean: "McDonald's", confidence: 0.98 },
  { pattern: /taco\s*bell/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Fast Food" }, merchant_clean: "Taco Bell", confidence: 0.98 },
  { pattern: /chipotle/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Fast Casual" }, merchant_clean: "Chipotle", confidence: 0.98 },
  { pattern: /starbucks/i, category: { l1: "Food & Dining", l2: "Coffee & Tea", l3: "Coffee Shop" }, merchant_clean: "Starbucks", confidence: 0.98 },
  { pattern: /dunkin/i, category: { l1: "Food & Dining", l2: "Coffee & Tea", l3: "Coffee Shop" }, merchant_clean: "Dunkin'", confidence: 0.98 },
  { pattern: /panda\s*express/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Fast Casual" }, merchant_clean: "Panda Express", confidence: 0.98 },
  { pattern: /olive\s*garden/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Sit-Down" }, merchant_clean: "Olive Garden", confidence: 0.98 },
  { pattern: /chili'?s/i, category: { l1: "Food & Dining", l2: "Dining Out", l3: "Sit-Down" }, merchant_clean: "Chili's", confidence: 0.98 },
  { pattern: /doordash/i, category: { l1: "Food & Dining", l2: "Delivery", l3: "Food Delivery" }, merchant_clean: "DoorDash", confidence: 0.95 },
  { pattern: /uber\s*eats/i, category: { l1: "Food & Dining", l2: "Delivery", l3: "Food Delivery" }, merchant_clean: "Uber Eats", confidence: 0.95 },
  { pattern: /grubhub/i, category: { l1: "Food & Dining", l2: "Delivery", l3: "Food Delivery" }, merchant_clean: "Grubhub", confidence: 0.95 },

  // Gas & Transportation
  { pattern: /shell\s*(?:oil|gas|service)/i, category: { l1: "Transportation", l2: "Fuel", l3: "Gas Station" }, merchant_clean: "Shell", confidence: 0.95 },
  { pattern: /chevron/i, category: { l1: "Transportation", l2: "Fuel", l3: "Gas Station" }, merchant_clean: "Chevron", confidence: 0.95 },
  { pattern: /exxon/i, category: { l1: "Transportation", l2: "Fuel", l3: "Gas Station" }, merchant_clean: "ExxonMobil", confidence: 0.95 },
  { pattern: /buc[\s-]?ee/i, category: { l1: "Transportation", l2: "Fuel", l3: "Gas Station" }, merchant_clean: "Buc-ee's", confidence: 0.95 },
  { pattern: /valero/i, category: { l1: "Transportation", l2: "Fuel", l3: "Gas Station" }, merchant_clean: "Valero", confidence: 0.95 },
  { pattern: /uber(?!\s*eats)/i, category: { l1: "Transportation", l2: "Rideshare", l3: "Ride" }, merchant_clean: "Uber", confidence: 0.92 },
  { pattern: /lyft/i, category: { l1: "Transportation", l2: "Rideshare", l3: "Ride" }, merchant_clean: "Lyft", confidence: 0.95 },

  // Bills & Utilities
  { pattern: /centerpoint/i, category: { l1: "Bills & Utilities", l2: "Electric", l3: "Power" }, merchant_clean: "CenterPoint Energy", confidence: 0.98 },
  { pattern: /at\s*&\s*t|att\s/i, category: { l1: "Bills & Utilities", l2: "Phone", l3: "Mobile" }, merchant_clean: "AT&T", confidence: 0.92 },
  { pattern: /t[\s-]?mobile/i, category: { l1: "Bills & Utilities", l2: "Phone", l3: "Mobile" }, merchant_clean: "T-Mobile", confidence: 0.95 },
  { pattern: /verizon/i, category: { l1: "Bills & Utilities", l2: "Phone", l3: "Mobile" }, merchant_clean: "Verizon", confidence: 0.95 },
  { pattern: /comcast|xfinity/i, category: { l1: "Bills & Utilities", l2: "Internet", l3: "ISP" }, merchant_clean: "Xfinity", confidence: 0.95 },
  { pattern: /spectrum/i, category: { l1: "Bills & Utilities", l2: "Internet", l3: "ISP" }, merchant_clean: "Spectrum", confidence: 0.95 },
  { pattern: /water\s*(?:bill|utility|dept)/i, category: { l1: "Bills & Utilities", l2: "Water", l3: "Municipal" }, merchant_clean: "Water Utility", confidence: 0.90 },
  { pattern: /geico/i, category: { l1: "Bills & Utilities", l2: "Insurance", l3: "Auto" }, merchant_clean: "GEICO", confidence: 0.95 },
  { pattern: /state\s*farm/i, category: { l1: "Bills & Utilities", l2: "Insurance", l3: "General" }, merchant_clean: "State Farm", confidence: 0.95 },
  { pattern: /progressive/i, category: { l1: "Bills & Utilities", l2: "Insurance", l3: "Auto" }, merchant_clean: "Progressive", confidence: 0.92 },

  // Subscriptions & Entertainment
  { pattern: /netflix/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Video" }, merchant_clean: "Netflix", confidence: 0.99 },
  { pattern: /spotify/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Music" }, merchant_clean: "Spotify", confidence: 0.99 },
  { pattern: /hulu/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Video" }, merchant_clean: "Hulu", confidence: 0.99 },
  { pattern: /disney\s*\+|disneyplus/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Video" }, merchant_clean: "Disney+", confidence: 0.99 },
  { pattern: /hbo\s*max|max\.com/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Video" }, merchant_clean: "Max", confidence: 0.99 },
  { pattern: /apple.*(?:music|tv|one|arcade)/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Bundle" }, merchant_clean: "Apple Services", confidence: 0.95 },
  { pattern: /youtube\s*(?:premium|music)/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Video" }, merchant_clean: "YouTube Premium", confidence: 0.98 },
  { pattern: /amazon\s*prime/i, category: { l1: "Entertainment", l2: "Streaming", l3: "Bundle" }, merchant_clean: "Amazon Prime", confidence: 0.95 },
  { pattern: /playstation|psn/i, category: { l1: "Entertainment", l2: "Gaming", l3: "Console" }, merchant_clean: "PlayStation", confidence: 0.95 },
  { pattern: /xbox|microsoft\s*game/i, category: { l1: "Entertainment", l2: "Gaming", l3: "Console" }, merchant_clean: "Xbox", confidence: 0.95 },
  { pattern: /steam/i, category: { l1: "Entertainment", l2: "Gaming", l3: "PC" }, merchant_clean: "Steam", confidence: 0.90 },

  // Shopping & Online
  { pattern: /amazon(?!\s*prime)/i, category: { l1: "Shopping", l2: "Online", l3: "Marketplace" }, merchant_clean: "Amazon", confidence: 0.85 },
  { pattern: /best\s*buy/i, category: { l1: "Shopping", l2: "Electronics", l3: "Retail" }, merchant_clean: "Best Buy", confidence: 0.95 },
  { pattern: /home\s*depot/i, category: { l1: "Housing", l2: "Home Improvement", l3: "Hardware" }, merchant_clean: "Home Depot", confidence: 0.95 },
  { pattern: /lowe'?s/i, category: { l1: "Housing", l2: "Home Improvement", l3: "Hardware" }, merchant_clean: "Lowe's", confidence: 0.95 },
  { pattern: /ikea/i, category: { l1: "Housing", l2: "Furniture", l3: "Home" }, merchant_clean: "IKEA", confidence: 0.95 },
  { pattern: /apple\.com|apple\s*store/i, category: { l1: "Shopping", l2: "Electronics", l3: "Apple" }, merchant_clean: "Apple Store", confidence: 0.95 },

  // Health
  { pattern: /cvs/i, category: { l1: "Health & Fitness", l2: "Pharmacy", l3: "Drugstore" }, merchant_clean: "CVS Pharmacy", confidence: 0.92 },
  { pattern: /walgreens/i, category: { l1: "Health & Fitness", l2: "Pharmacy", l3: "Drugstore" }, merchant_clean: "Walgreens", confidence: 0.92 },
  { pattern: /gym|planet\s*fitness|la\s*fitness|24\s*hour\s*fitness/i, category: { l1: "Health & Fitness", l2: "Gym", l3: "Membership" }, merchant_clean: "Gym Membership", confidence: 0.90 },

  // Housing
  { pattern: /rent|apartment|lease/i, category: { l1: "Housing", l2: "Rent", l3: "Monthly Rent" }, merchant_clean: "Rent Payment", confidence: 0.88 },
  { pattern: /mortgage/i, category: { l1: "Housing", l2: "Mortgage", l3: "Home Loan" }, merchant_clean: "Mortgage Payment", confidence: 0.95 },

  // Income patterns
  { pattern: /(?:direct\s*)?deposit.*(?:payroll|salary|wage)/i, category: { l1: "Income", l2: "Salary", l3: "Paycheck" }, merchant_clean: "Salary Deposit", confidence: 0.95 },
  { pattern: /payroll/i, category: { l1: "Income", l2: "Salary", l3: "Paycheck" }, merchant_clean: "Payroll", confidence: 0.92 },
  { pattern: /interest\s*(?:paid|earned|payment)/i, category: { l1: "Income", l2: "Interest", l3: "Bank Interest" }, merchant_clean: "Interest Income", confidence: 0.90 },
  { pattern: /dividend/i, category: { l1: "Income", l2: "Investment", l3: "Dividends" }, merchant_clean: "Dividend Income", confidence: 0.92 },
  { pattern: /refund/i, category: { l1: "Income", l2: "Refund", l3: "Return" }, merchant_clean: "Refund", confidence: 0.85 },

  // Transfers
  { pattern: /zelle/i, category: { l1: "Transfer", l2: "P2P", l3: "Zelle" }, merchant_clean: "Zelle Transfer", confidence: 0.90 },
  { pattern: /venmo/i, category: { l1: "Transfer", l2: "P2P", l3: "Venmo" }, merchant_clean: "Venmo Transfer", confidence: 0.90 },
  { pattern: /cash\s*app/i, category: { l1: "Transfer", l2: "P2P", l3: "Cash App" }, merchant_clean: "Cash App Transfer", confidence: 0.90 },
  { pattern: /transfer\s*(?:to|from)/i, category: { l1: "Transfer", l2: "Internal", l3: "Bank Transfer" }, merchant_clean: "Bank Transfer", confidence: 0.85 },

  // Fees
  { pattern: /atm\s*(?:fee|withdrawal|surcharge)/i, category: { l1: "Fees & Charges", l2: "ATM", l3: "Fee" }, merchant_clean: "ATM Fee", confidence: 0.95 },
  { pattern: /overdraft/i, category: { l1: "Fees & Charges", l2: "Bank Fee", l3: "Overdraft" }, merchant_clean: "Overdraft Fee", confidence: 0.95 },
  { pattern: /(?:monthly|service)\s*fee/i, category: { l1: "Fees & Charges", l2: "Bank Fee", l3: "Service Fee" }, merchant_clean: "Service Fee", confidence: 0.92 },
];
