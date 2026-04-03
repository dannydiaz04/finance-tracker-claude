import { Transaction, CategorizationResult } from "@/lib/data/types";
import { CATEGORIZATION_RULES, CategorizationRule } from "./rules";

const userOverrides: Map<string, CategorizationRule> = new Map();

export function categorizeTransaction(
  description: string,
  amount: number
): CategorizationResult | null {
  for (const [, override] of userOverrides) {
    if (override.pattern.test(description)) {
      return {
        transaction_id: "",
        category_l1: override.category.l1,
        category_l2: override.category.l2,
        category_l3: override.category.l3,
        merchant_clean: override.merchant_clean,
        confidence_score: override.confidence,
        method: "user_override",
      };
    }
  }

  for (const rule of CATEGORIZATION_RULES) {
    if (rule.pattern.test(description)) {
      return {
        transaction_id: "",
        category_l1: rule.category.l1,
        category_l2: rule.category.l2,
        category_l3: rule.category.l3,
        merchant_clean: rule.merchant_clean,
        confidence_score: rule.confidence,
        method: "rule",
      };
    }
  }

  if (amount > 0) {
    return {
      transaction_id: "",
      category_l1: "Income",
      category_l2: "Other",
      category_l3: "Miscellaneous",
      merchant_clean: description.substring(0, 30),
      confidence_score: 0.4,
      method: "rule",
    };
  }

  return null;
}

export function categorizeBatch(
  transactions: Transaction[]
): CategorizationResult[] {
  return transactions.map((txn) => {
    const result = categorizeTransaction(txn.description_raw, txn.amount);
    if (result) {
      return { ...result, transaction_id: txn.transaction_id };
    }
    return {
      transaction_id: txn.transaction_id,
      category_l1: "Uncategorized",
      category_l2: "Unknown",
      category_l3: "Unknown",
      merchant_clean: txn.description_raw.substring(0, 30),
      confidence_score: 0,
      method: "rule" as const,
    };
  });
}

export function addUserOverride(
  merchantPattern: string,
  category: { l1: string; l2: string; l3: string },
  merchantClean: string
): void {
  userOverrides.set(merchantPattern.toLowerCase(), {
    pattern: new RegExp(merchantPattern, "i"),
    category,
    merchant_clean: merchantClean,
    confidence: 1.0,
  });
}

export function removeUserOverride(merchantPattern: string): void {
  userOverrides.delete(merchantPattern.toLowerCase());
}

export function getUserOverrides(): CategorizationRule[] {
  return Array.from(userOverrides.values());
}
